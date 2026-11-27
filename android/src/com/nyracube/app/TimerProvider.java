package com.nyracube.app;

import android.content.Context;
import com.cube.nanotimer.Options;
import com.cube.nanotimer.scrambler.Scrambler;
import com.cube.nanotimer.scrambler.basic.*;
import com.cube.nanotimer.scrambler.randomstate.*;
import com.cube.nanotimer.scrambler.randomstate.fto.RSFTOScrambler;
import com.cube.nanotimer.scrambler.randomstate.pyraminx.RSPyraminxScrambler;
import com.cube.nanotimer.scrambler.randomstate.skewb.RSSkewbScrambler;
import com.cube.nanotimer.scrambler.randomstate.square1.RSSquare1Scrambler;
import com.cube.nanotimer.scrambler.cross.*;
import com.cube.nanotimer.smartcube.drill.LayerRotation;
import com.cube.nanotimer.util.ScrambleViewNotation;
import com.cube.nanotimer.vo.*;
import java.util.*;
import org.json.*;

/** Local synchronous engine, called exclusively from a background executor. */
public final class TimerProvider {
 private final Context context;
 private volatile RSScrambler running;
 private final Set<String> prepared=new HashSet<String>();
 private final Map<CrossFace,CrossSolver> cross=new EnumMap<CrossFace,CrossSolver>(CrossFace.class);
 public TimerProvider(Context context){this.context=context;}
 public void cancel(){RSScrambler s=running;if(s!=null)s.stop();}
 public JSONObject request(JSONObject input)throws Exception {
  String op=input.optString("op","scramble");
  if("cross".equals(op))return solveCross(input);
  if("case-scramble".equals(op))return caseScramble(input);
  if(!"scramble".equals(op))throw new IllegalArgumentException("Unbekannter Auftrag");
  String puzzle=input.optString("puzzle","333"),mode=input.optString("mode","default");
  Options.INSTANCE.configure(input.optString("bigNotation","wide"),input.optString("clockNotation","wca"));
  RSScrambler rs=null;Scrambler basic=null;CubeType type;
  switch(puzzle){
   case "222":type=CubeType.TWO_BY_TWO;rs=new RSTwoScrambler();break;
   case "333":type=CubeType.THREE_BY_THREE;rs=new RSThreeScrambler();break;
   case "444":type=CubeType.FOUR_BY_FOUR;basic=new FourScrambler();break;
   case "555":type=CubeType.FIVE_BY_FIVE;basic=new FiveScrambler();break;
   case "666":type=CubeType.SIX_BY_SIX;basic=new SixScrambler();break;
   case "777":type=CubeType.SEVEN_BY_SEVEN;basic=new SevenScrambler();break;
   case "minx":type=CubeType.MEGAMINX;basic=new MegaminxScrambler();break;
   case "pyram":type=CubeType.PYRAMINX;rs=new RSPyraminxScrambler();break;
   case "skewb":type=CubeType.SKEWB;rs=new RSSkewbScrambler();break;
   case "sq1":type=CubeType.SQUARE1;rs=new RSSquare1Scrambler();break;
   case "clock":type=CubeType.CLOCK;basic="pins".equals(input.optString("clockNotation"))?new ClockUUdUxxScrambler():"ud".equals(input.optString("clockNotation"))?new ClockUUdduxdxScrambler():new ClockURxDRxDLxScrambler();break;
   case "fto":type=CubeType.FTO;rs=new RSFTOScrambler();break;
   default:throw new IllegalArgumentException("Unbekanntes Puzzle");
  }
  ScrambleType scrambleType=ScrambleTypes.DEFAULT;
  if("333".equals(puzzle)&&!"default".equals(mode)){
   boolean found=false;for(ScrambleType s:ScrambleTypes.THREE_BY_THREE)if(s.getName().equals(mode)){scrambleType=s;found=true;break;}
   if(!found)throw new IllegalArgumentException("Unbekannter Trainings-Scramble");
  }
  String[] moves;
  if(rs!=null){
   running=rs;
   try{if(!prepared.contains(puzzle)){rs.prepareGenTables(context);rs.genTables();prepared.add(puzzle);}moves=rs.getNewScramble(new ScrambleConfig("222".equals(puzzle)?11:23,scrambleType));}
   finally{running=null;}
  }else moves=basic.getNewScramble();
  if(moves==null||moves.length==0)throw new IllegalStateException("Scramble-Erzeugung abgebrochen");
  String face=scrambleType.hasLastLayer()?input.optString("lastLayer","D"):"U";
  if(scrambleType.hasLastLayer())moves=LayerRotation.toFace(moves,face);
  String display=String.join(" ",moves).replaceAll("\\s+"," ").trim();
  String visual=ScrambleViewNotation.toCubingNotation(moves,type);
  if("sq1".equals(puzzle)&&visual!=null)display=visual;
  return new JSONObject().put("text",display).put("visual",visual==null?JSONObject.NULL:visual).put("tokens",new JSONArray(Arrays.asList(moves))).put("holding",LayerRotation.toTop(face)).put("randomState",rs!=null);
 }
 private int[] intArray(JSONObject input,String key,int n)throws Exception{JSONArray a=input.getJSONArray(key);if(a.length()!=n)throw new IllegalArgumentException("Invalid cube state");int[] out=new int[n];for(int i=0;i<n;i++){Object v=a.get(i);if(!(v instanceof Number)||((Number)v).doubleValue()!=a.getInt(i))throw new IllegalArgumentException("Invalid cube value");out[i]=a.getInt(i);}return out;}
 private JSONObject caseScramble(JSONObject input)throws Exception{
  int[] cp=intArray(input,"cp",8),co=intArray(input,"co",8),ep=intArray(input,"ep",12),eo=intArray(input,"eo",12);
  PracticeScrambler.validate(cp,co,ep,eo);
  if(!prepared.contains("333")){ThreeSolver.genTables();prepared.add("333");}
  String[] moves=PracticeScrambler.scramble(cp,co,ep,eo);
  return new JSONObject().put("tokens",new JSONArray(Arrays.asList(moves)));
 }
 private JSONObject solveCross(JSONObject input)throws Exception{
  String scramble=input.getString("scramble");if(scramble.length()>5000)throw new IllegalArgumentException("Scramble zu lang");
  CrossFace face=CrossFace.valueOf(input.optString("face","U"));String neutrality=input.optString("neutrality","specific");
  List<CrossFace> faces="full".equals(neutrality)?Arrays.asList(CrossFace.values()):"dual".equals(neutrality)?Arrays.asList(face,face.opposite()):Arrays.asList(face);
  JSONArray groups=new JSONArray();for(CrossFace f:faces){
   CrossSolver solver=cross.get(f);if(solver==null){solver=new CrossSolver(f.getCrossPieces());cross.put(f,solver);}
   List<String[]> solutions=solver.solve(scramble);JSONArray rows=new JSONArray();for(String[] row:solutions)rows.put(new JSONArray(Arrays.asList(CrossFormatter.toCrossOnBottom(f,row))));
   groups.put(new JSONObject().put("face",f.name()).put("length",solver.optimalLength(scramble)).put("solutions",rows));
  }
  return new JSONObject().put("groups",groups);
 }
}
