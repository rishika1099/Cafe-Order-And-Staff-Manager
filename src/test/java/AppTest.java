import static org.junit.Assert.*;
import org.junit.Test;

public class AppTest {
    @Test public void ticketsAreServedInArrivalOrder() {
        App.restore("101\t0\t0\n");
        App.contact("Staff","Kai","Lead");
        assertFalse(App.order("Jo","Nobody","1,0,0,0,0,0").isEmpty());
        assertFalse(App.order("Jo","Kai","0,0,0,0,0,0").isEmpty());
        assertEquals("",App.order("Jo","Kai","2,0,0,0,0,0"));
        App.order("Bo","Kai","0,1,0,0,0,0");
        String prior=App.state();
        App.restore(prior);
        assertEquals(prior,App.state());
        App.serve();
        assertFalse(App.state().contains("Jo"));
        assertTrue(App.state().startsWith("103\t1\t500"));
        assertTrue(App.state().contains("Bo"));
    }
    @Test public void directoryUpdatesIgnoreCase() {
        App.restore("101\t0\t0\n");
        App.contact("Customer","Pat","old");
        App.contact("Customer","PAT","new");
        assertFalse(App.state().contains("old"));
        assertTrue(App.state().contains("new"));
    }
}
