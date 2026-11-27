package com.nyracube.app;

import android.Manifest;
import android.app.Activity;
import android.bluetooth.*;
import android.bluetooth.le.*;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.ParcelUuid;
import android.os.SystemClock;
import android.util.Base64;
import android.util.SparseArray;
import org.json.JSONObject;
import java.util.*;

/** BLE transport only. GAN packet decoding is bundled separately and never uses a remote page. */
public final class SmartCubeBle {
 public interface Sink { void send(JSONObject event); }
 public static final int PERMISSIONS=611;
 private static final String[] SERVICES={"6e400001-b5a3-f393-e0a9-e50e24dc4179","8653000a-43e6-47b7-9cb0-5fc21d4ae340","00000010-0000-fff7-fff6-fff5fff4fff0"};
 private static final String[] COMMANDS={"28be4a4a-cd67-11e9-a32f-2a2ae2dbcce4","8653000c-43e6-47b7-9cb0-5fc21d4ae340","0000fff5-0000-1000-8000-00805f9b34fb"};
 private static final String[] STATES={"28be4cb6-cd67-11e9-a32f-2a2ae2dbcce4","8653000b-43e6-47b7-9cb0-5fc21d4ae340","0000fff6-0000-1000-8000-00805f9b34fb"};
 private final Activity activity;private final Sink sink;private final Handler handler=new Handler(Looper.getMainLooper());
 private final Map<String,BluetoothDevice> found=new HashMap<String,BluetoothDevice>();
 private final Map<String,String> advertisedMac=new HashMap<String,String>();
 private final ArrayDeque<Write> writes=new ArrayDeque<Write>();
 private BluetoothAdapter adapter;private BluetoothLeScanner scanner;private BluetoothGatt gatt;
 private BluetoothGattCharacteristic command,notifications;private Write activeWrite;private boolean scanning,pendingScan,closed,ready;private int generation,protocol;
 private String address="",name="",mac="";
 private static final class Write{String id;byte[] data;Write(String i,byte[] d){id=i;data=d;}}
 public SmartCubeBle(Activity a,Sink s){activity=a;sink=s;BluetoothManager m=(BluetoothManager)a.getSystemService(Activity.BLUETOOTH_SERVICE);adapter=m==null?null:m.getAdapter();}
 private JSONObject event(String type){JSONObject out=new JSONObject();try{out.put("type",type).put("generation",generation).put("at",SystemClock.elapsedRealtime());}catch(Exception ignored){}return out;}
 private void emit(JSONObject out){sink.send(out);}
 private void status(String phase,String code){try{emit(event("STATUS").put("phase",phase).put("code",code).put("name",name));}catch(Exception ignored){}}
 private boolean permissions(){return Build.VERSION.SDK_INT>=31?activity.checkSelfPermission("android.permission.BLUETOOTH_SCAN")==PackageManager.PERMISSION_GRANTED&&activity.checkSelfPermission("android.permission.BLUETOOTH_CONNECT")==PackageManager.PERMISSION_GRANTED:activity.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)==PackageManager.PERMISSION_GRANTED;}
 public void scan(){if(closed)return;if(adapter==null){status("error","unsupported");return;}if(!permissions()){pendingScan=true;activity.requestPermissions(Build.VERSION.SDK_INT>=31?new String[]{"android.permission.BLUETOOTH_SCAN","android.permission.BLUETOOTH_CONNECT"}:new String[]{Manifest.permission.ACCESS_FINE_LOCATION},PERMISSIONS);return;}
  try{if(!adapter.isEnabled()){status("off","bluetooth_off");return;}stopScan();found.clear();advertisedMac.clear();scanner=adapter.getBluetoothLeScanner();if(scanner==null){status("error","scanner_unavailable");return;}scanning=true;scanner.startScan(null,new ScanSettings.Builder().setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build(),scanCallback);status("scanning","");handler.postDelayed(scanTimeout,12000);}catch(SecurityException e){status("error","permission");}catch(Exception e){status("error","scan_failed");}}
 public void permissionResult(){if(!pendingScan)return;pendingScan=false;if(permissions())scan();else status("error","permission_denied");}
 private final Runnable scanTimeout=new Runnable(){public void run(){stopScan();status(gatt==null?"idle":"connected",found.isEmpty()?"none_found":"");}};
 public void stopScan(){handler.removeCallbacks(scanTimeout);if(scanning&&scanner!=null)try{scanner.stopScan(scanCallback);}catch(Exception ignored){}scanning=false;}
 private final ScanCallback scanCallback=new ScanCallback(){@Override public void onScanResult(int type,ScanResult result){final ScanResult r=result;handler.post(new Runnable(){public void run(){if(!scanning||closed)return;try{
   BluetoothDevice d=r.getDevice();ScanRecord record=r.getScanRecord();String n=record!=null?record.getDeviceName():null;if(n==null)n=d.getName();if(n==null)n="";
   boolean gan=n.toUpperCase(Locale.US).startsWith("GAN");if(record!=null&&record.getServiceUuids()!=null)for(ParcelUuid u:record.getServiceUuids())for(String service:SERVICES)if(u.toString().equalsIgnoreCase(service))gan=true;if(!gan)return;
   String addr=d.getAddress();found.put(addr,d);if(record!=null){SparseArray<byte[]> data=record.getManufacturerSpecificData();for(int i=0;i<data.size();i++)if((data.keyAt(i)&255)==1){byte[] b=data.valueAt(i);int len=Math.min(9,b.length);if(len>=6){StringBuilder sb=new StringBuilder();for(int j=len-1;j>=len-6;j--){if(sb.length()>0)sb.append(':');sb.append(String.format(Locale.US,"%02X",b[j]&255));}advertisedMac.put(addr,sb.toString());break;}}}
   emit(event("DEVICE").put("id",addr).put("name",n.length()>0?n:"Smartcube").put("rssi",r.getRssi()));
  }catch(Exception ignored){}}});}@Override public void onScanFailed(final int code){handler.post(new Runnable(){public void run(){stopScan();status("error","scan_"+code);}});}};
 public void enableBluetooth(){try{activity.startActivity(new Intent(BluetoothAdapter.ACTION_REQUEST_ENABLE));}catch(Exception e){status("error","bluetooth_settings");}}
 public void connect(String id){if(closed)return;if(!permissions()){status("error","permission");return;}BluetoothDevice d=found.get(id);if(d==null){status("error","scan_again");return;}disconnect(false);generation++;stopScan();address=id;mac=advertisedMac.containsKey(id)?advertisedMac.get(id):id;
  try{name=d.getName()==null?"Smartcube":d.getName();status("connecting","");gatt=d.connectGatt(activity,false,callback,BluetoothDevice.TRANSPORT_LE);handler.postDelayed(connectTimeout,18000);}catch(Exception e){disconnect(false);status("error","connect_failed");}}
 private final Runnable connectTimeout=new Runnable(){public void run(){if(!ready){disconnect(false);status("error","connect_timeout");}}};
 private final Runnable writeTimeout=new Runnable(){public void run(){if(activeWrite!=null){reply(activeWrite.id,false,"write_timeout");activeWrite=null;disconnect(false);status("error","write_timeout");}}};
 private final BluetoothGattCallback callback=new BluetoothGattCallback(){
  @Override public void onConnectionStateChange(final BluetoothGatt source,final int result,final int state){handler.post(new Runnable(){public void run(){if(source!=gatt)return;if(result!=BluetoothGatt.GATT_SUCCESS||state==BluetoothProfile.STATE_DISCONNECTED){disconnect(false);status("disconnected",result==0?"":"gatt_"+result);return;}if(state==BluetoothProfile.STATE_CONNECTED)try{if(!source.discoverServices()){disconnect(false);status("error","services_failed");}}catch(Exception e){disconnect(false);status("error","services_failed");}}});}
  @Override public void onServicesDiscovered(final BluetoothGatt source,final int result){handler.post(new Runnable(){public void run(){if(source!=gatt)return;if(result!=0){disconnect(false);status("error","services_failed");return;}try{for(int i=0;i<SERVICES.length;i++){BluetoothGattService service=source.getService(UUID.fromString(SERVICES[i]));if(service==null)continue;command=service.getCharacteristic(UUID.fromString(COMMANDS[i]));notifications=service.getCharacteristic(UUID.fromString(STATES[i]));protocol=i+2;if(command!=null&&notifications!=null)break;}
    if(command==null||notifications==null){disconnect(false);status("error","firmware_unsupported");return;}
    if(!source.setCharacteristicNotification(notifications,true))throw new IllegalStateException();BluetoothGattDescriptor cccd=notifications.getDescriptor(UUID.fromString("00002902-0000-1000-8000-00805f9b34fb"));if(cccd==null)throw new IllegalStateException();cccd.setValue(BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE);if(!source.writeDescriptor(cccd))throw new IllegalStateException();
   }catch(Exception e){disconnect(false);status("error","notify_failed");}}});}
  @Override public void onDescriptorWrite(final BluetoothGatt source,BluetoothGattDescriptor descriptor,final int result){handler.post(new Runnable(){public void run(){if(source!=gatt)return;if(result!=0){disconnect(false);status("error","notify_failed");return;}handler.removeCallbacks(connectTimeout);ready=true;try{emit(event("LINK").put("protocol",protocol).put("address",address).put("mac",mac).put("name",name));}catch(Exception ignored){}}});}
  @Override public void onCharacteristicChanged(BluetoothGatt source,BluetoothGattCharacteristic characteristic){packet(source,characteristic.getValue());}
  @Override public void onCharacteristicChanged(BluetoothGatt source,BluetoothGattCharacteristic characteristic,byte[] value){packet(source,value);}
  @Override public void onCharacteristicWrite(final BluetoothGatt source,BluetoothGattCharacteristic characteristic,final int result){handler.post(new Runnable(){public void run(){if(source!=gatt||activeWrite==null)return;handler.removeCallbacks(writeTimeout);reply(activeWrite.id,result==0,result==0?"":"gatt_"+result);activeWrite=null;nextWrite();}});}
 };
 private void packet(final BluetoothGatt source,byte[] bytes){if(bytes==null||bytes.length<16||bytes.length>128)return;final byte[] data=bytes.clone();final long at=SystemClock.elapsedRealtime();handler.post(new Runnable(){public void run(){if(source!=gatt||closed)return;try{emit(event("PACKET").put("data",Base64.encodeToString(data,Base64.NO_WRAP)).put("at",at));}catch(Exception ignored){}}});}
 public void write(String id,String payload,int expectedGeneration){if(expectedGeneration!=generation||gatt==null||command==null){reply(id,false,"disconnected");return;}try{byte[] bytes=Base64.decode(payload,Base64.NO_WRAP);if(bytes.length<16||bytes.length>64||writes.size()>24||id.length()>80)throw new IllegalArgumentException();writes.add(new Write(id,bytes));nextWrite();}catch(Exception e){reply(id,false,"invalid_write");}}
 private void nextWrite(){if(activeWrite!=null||writes.isEmpty()||gatt==null||command==null)return;activeWrite=writes.remove();try{command.setWriteType((command.getProperties()&BluetoothGattCharacteristic.PROPERTY_WRITE)!=0?BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT:BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE);command.setValue(activeWrite.data);if(!gatt.writeCharacteristic(command))throw new IllegalStateException();handler.postDelayed(writeTimeout,5000);}catch(Exception e){reply(activeWrite.id,false,"write_failed");activeWrite=null;disconnect(false);status("error","write_failed");}}
 private void reply(String id,boolean ok,String error){try{emit(event("WRITE").put("id",id).put("ok",ok).put("error",error));}catch(Exception ignored){}}
 public void disconnect(boolean notify){stopScan();handler.removeCallbacks(connectTimeout);handler.removeCallbacks(writeTimeout);if(activeWrite!=null){reply(activeWrite.id,false,"disconnected");activeWrite=null;}while(!writes.isEmpty())reply(writes.remove().id,false,"disconnected");BluetoothGatt old=gatt;ready=false;gatt=null;command=null;notifications=null;if(old!=null)try{old.disconnect();old.close();}catch(Exception ignored){}if(notify)status("disconnected","");}
 public void pause(){stopScan();if(gatt!=null){disconnect(false);status("disconnected","background");}}
 public void close(){disconnect(false);closed=true;handler.removeCallbacksAndMessages(null);}
}
