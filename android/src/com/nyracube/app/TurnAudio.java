package com.nyracube.app;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.SoundPool;
import java.util.Locale;

/** Short click, or a real cube sound matched to the actual rotation duration. */
final class TurnAudio {
    private static final int[] DURATIONS = {75,108,144,180,195,216,252,288,300,324,360,396,432,468,500,504,540,576,612,648,684,720,756,792,828,864,900,936,972,1008,1044,1080,1116,1152,1188,1224,1260,1296,1332,1368,1404,1440,1476,1512,1548,1584,1620,1656,1692,1728,1764,1800,1836,1872,1908,1944,1980,2016,2052,2088,2124,2160};
    private SoundPool pool;
    private final int[] samples = new int[DURATIONS.length + 1];
    private final boolean[] ready = new boolean[DURATIONS.length + 1];
    private int stream, pendingSample;
    private double pendingDuration;
    private boolean released;
    private long pendingAt;

    TurnAudio(Context context) {
        try {
            pool = new SoundPool.Builder().setMaxStreams(1).setAudioAttributes(
                new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build()).build();
            pool.setOnLoadCompleteListener(new SoundPool.OnLoadCompleteListener() {
                @Override public void onLoadComplete(SoundPool soundPool, int sampleId, int status) {
                    if (released || soundPool != pool) return;
                    int index = -1;
                    for (int i=0; i<samples.length; i++) if (samples[i] == sampleId && sampleId != 0) { index=i; break; }
                    if (index < 0) return;
                    ready[index] = status == 0;
                    if (pendingAt == 0 || pendingSample != index) return;
                    long elapsed = System.currentTimeMillis() - pendingAt;
                    double remaining = pendingDuration - elapsed;
                    pendingAt = 0;
                    if (ready[index] && elapsed < 250 && remaining >= pendingDuration*.5) start(index, remaining);
                }
            });
            load(context, 0);
            // Decode the two default animation lengths before the rest of the bank.
            load(context, nearest(500));
            load(context, nearest(504));
            for (int i=1; i<samples.length; i++) if (samples[i] == 0) load(context, i);
        } catch (RuntimeException error) { release(); }
    }

    private void load(Context context, int index) {
        String name = index == 0 ? "cube_click" : DURATIONS[index-1] == 195 ? "cube_real" : String.format(Locale.US,"cube_real_%05d", DURATIONS[index-1]);
        samples[index] = pool.load(context, context.getResources().getIdentifier(name,"raw",context.getPackageName()),1);
    }
    private static int nearest(double duration) {
        int best=0;
        for (int i=1; i<DURATIONS.length; i++) if (Math.abs(Math.log(DURATIONS[i]/duration)) < Math.abs(Math.log(DURATIONS[best]/duration))) best=i;
        return best+1;
    }
    void play(int requestedChoice, double requestedDuration) {
        if (released || pool == null) return;
        double duration = Double.isNaN(requestedDuration) || Double.isInfinite(requestedDuration) || requestedDuration <= 0 ? 500 : Math.max(75,Math.min(2160,requestedDuration));
        int index = requestedChoice == 1 ? nearest(duration) : 0;
        stop();
        if (!ready[index]) {
            pendingSample = index;
            pendingDuration = duration;
            pendingAt = System.currentTimeMillis();
            return;
        }
        start(index, duration);
    }
    private void start(int index, double duration) {
        try {
            float rate = index == 0 ? 1.f : (float)(DURATIONS[index-1]/duration);
            if (rate < .5f || rate > 2.f) return;
            stream = pool.play(samples[index],.85f,.85f,1,0,rate);
        } catch (RuntimeException error) { /* Audio cannot interrupt a lesson. */ }
    }
    void stop() {
        pendingAt = 0;
        if (pool != null && stream != 0) pool.stop(stream);
        stream = 0;
    }
    void release() {
        stop();released = true;
        if (pool != null) { pool.release();pool = null; }
    }
}
