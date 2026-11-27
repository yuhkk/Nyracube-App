package com.nyracube.app;
import com.cube.nanotimer.vo.ThreeCubeState;
import com.cube.nanotimer.scrambler.randomstate.ThreeSolver;
import com.cube.nanotimer.util.helper.Utils;
/** Exact state solver used off the UI thread. Input comes from the sticker model. */
public final class PracticeScrambler {
 public static void validate(int[] cp,int[] co,int[] ep,int[] eo){
  permutation(cp,8);permutation(ep,12);orientation(co,8,3);orientation(eo,12,2);
  if(parity(cp)!=parity(ep))throw new IllegalArgumentException("Invalid cube parity");
 }
 private static void permutation(int[] p,int n){if(p.length!=n)throw new IllegalArgumentException("Invalid permutation");boolean[] seen=new boolean[n];for(int x:p){if(x<0||x>=n||seen[x])throw new IllegalArgumentException("Invalid permutation");seen[x]=true;}}
 private static void orientation(int[] p,int n,int mod){if(p.length!=n)throw new IllegalArgumentException("Invalid orientation");int sum=0;for(int x:p){if(x<0||x>=mod)throw new IllegalArgumentException("Invalid orientation");sum+=x;}if(sum%mod!=0)throw new IllegalArgumentException("Invalid orientation sum");}
 private static int parity(int[] p){int result=0;for(int i=0;i<p.length;i++)for(int j=i+1;j<p.length;j++)if(p[i]>p[j])result^=1;return result;}
 public static String[] scramble(int[] cp,int[] co,int[] ep,int[] eo){validate(cp,co,ep,eo);ThreeCubeState state=new ThreeCubeState();for(int i=0;i<8;i++){state.cornerPermutations[i]=(byte)cp[i];state.cornerOrientations[i]=(byte)co[i];}for(int i=0;i<12;i++){state.edgePermutations[i]=(byte)ep[i];state.edgeOrientations[i]=(byte)eo[i];}if(state.isSolved())return new String[0];String[] solution=new ThreeSolver().getSolution(state);if(solution==null)throw new IllegalStateException("Case scramble could not be generated");return Utils.invertMoves(solution);}
}
