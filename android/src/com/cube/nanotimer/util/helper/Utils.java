// Minimal adapter; the move inversion follows Cubench (GPL-3.0-or-later).
package com.cube.nanotimer.util.helper;
import java.util.Random;import java.security.SecureRandom;
public final class Utils {
 public static Random getRandom(){return new SecureRandom();}
 public static String[] invertMoves(String[] moves){if(moves==null)return null;String[] out=new String[moves.length];for(int i=0;i<moves.length;i++){String m=moves[moves.length-1-i];out[i]=m.endsWith("'")?m.substring(0,m.length()-1):m.endsWith("2")?m:m+"'";}return out;}
 public static byte[][] toTwoDimensionalByteArray(byte[] data,int n){byte[][] out=new byte[n][data.length/n];for(int i=0;i<n;i++)System.arraycopy(data,i*out[i].length,out[i],0,out[i].length);return out;}
}