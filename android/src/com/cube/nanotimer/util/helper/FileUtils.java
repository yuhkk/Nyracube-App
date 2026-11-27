// Local, bundled Square-1 table reader. No user files are deserialized.
package com.cube.nanotimer.util.helper;
import java.io.*;import java.util.zip.*;
public final class FileUtils {
 public static Object loadCompressedGzipSerializable(InputStream input)throws ClassNotFoundException,IOException{try(ObjectInputStream in=new ObjectInputStream(new GZIPInputStream(input))){return in.readObject();}}
 public static byte[] loadCompressedGzip(InputStream input,int length)throws IOException,DataFormatException{try(InputStream in=new GZIPInputStream(input);ByteArrayOutputStream out=new ByteArrayOutputStream()){byte[] b=new byte[8192];int n;while((n=in.read(b))!=-1)out.write(b,0,n);return out.toByteArray();}}
}