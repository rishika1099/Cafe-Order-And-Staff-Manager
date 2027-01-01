import java.util.*;
import org.teavm.jso.JSExport;

public class App {
    static final String[] MENU={"Espresso","Flat white","Iced latte","Matcha","Mocha","Chai"};
    static final int[] PRICES={250,375,425,475,450,350};
    static final TreeMap<String,String> people=new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
    static final Queue<String> tickets=new ArrayDeque<>();
    static int next=101, served=0, sales=0;

    public static void main(String[] args) {}

    @JSExport public static String menu(){
        StringBuilder out=new StringBuilder();
        for(int i=0;i<MENU.length;i++) out.append(MENU[i]+"\t"+PRICES[i]+"\n");
        return out.toString();
    }

    // Store directory entries by type and name so a customer can also be on staff.
    @JSExport public static String contact(String kind,String name,String info){
        if(!kind.equals("Staff")&&!kind.equals("Customer")) return "Unknown role";
        if(name.trim().isEmpty()||info.trim().isEmpty()) return "Enter both a name and details.";
        people.put(kind+"\t"+name.trim(),info.trim());
        return "";
    }

    @JSExport public static String order(String guest,String staff,String basket){
        if(!people.containsKey("Staff\t"+staff)) return "Choose a staff member.";
        int total=0;
        String items="";
        String[] amounts=basket.split(",");
        if(amounts.length!=MENU.length) return "Invalid basket.";
        for(int i=0;i<MENU.length;i++){
            int count=Integer.parseInt(amounts[i]);
            if(count<0||count>99) return "Limit each item to 99.";
            if(count>0){
                total+=count*PRICES[i];
                if(!items.isEmpty()) items+=", ";
                items+=count+" × "+MENU[i];
            }
        }
        if(total==0) return "Add a drink first.";
        tickets.add((next++)+"\t"+(guest.trim().isEmpty()?"Walk-in":guest.trim())+"\t"+staff+"\t"+items+"\t"+total);
        return "";
    }

    @JSExport public static String serve(){
        if(tickets.isEmpty())return "No open orders.";
        String ticket=tickets.remove();
        served++;
        sales+=Integer.parseInt(ticket.split("\t")[4]);
        return "";
    }

    @JSExport public static String state(){
        StringBuilder s=new StringBuilder(next+"\t"+served+"\t"+sales+"\n");
        for(String k:people.keySet()) s.append(k+"\t"+people.get(k)+"\n");
        for(String t:tickets)s.append("Order\t"+t+"\n");
        return s.toString();
    }

    @JSExport public static void restore(String saved){
        String[] rows=saved.split("\n");
        String[] meta=rows[0].split("\t");
        next=Integer.parseInt(meta[0]);
        served=Integer.parseInt(meta[1]);
        sales=Integer.parseInt(meta[2]);
        tickets.clear();
        people.clear();
        for(int i=1;i<rows.length;i++){
            String[] fields=rows[i].split("\t");
            if(fields[0].equals("Order"))tickets.add(rows[i].substring(6));
            else contact(fields[0],fields[1],fields[2]);
        }
    }
}
