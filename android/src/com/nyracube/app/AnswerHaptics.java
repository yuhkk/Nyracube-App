package com.nyracube.app;
import android.os.VibrationEffect;
/** Answer feedback is independent of rotation haptics and uses the shared strength. */
public final class AnswerHaptics {
 private AnswerHaptics() {}
 public static VibrationEffect create(boolean correct, int strength, boolean amplitudeControl) {
  int level=Math.max(1,Math.min(3,strength));
  int amplitude=amplitudeControl?new int[]{0,55,125,220}[level]:VibrationEffect.DEFAULT_AMPLITUDE;
  if(correct)return VibrationEffect.createOneShot(new long[]{0,18,24,30}[level],amplitude);
  long pulse=new long[]{0,23,30,38}[level];
  // Explicit zero amplitudes preserve the pause on motors without amplitude control.
  return VibrationEffect.createWaveform(new long[]{0,pulse,55,pulse},new int[]{0,amplitude,0,amplitude},-1);
 }
}
