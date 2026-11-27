import com.nyracube.app.TimerProvider;import org.json.*;
public class PracticeRequest {public static void main(String[] args)throws Exception {System.out.print(new TimerProvider(new android.content.Context()).request(new JSONObject(args[0])).toString());}}
