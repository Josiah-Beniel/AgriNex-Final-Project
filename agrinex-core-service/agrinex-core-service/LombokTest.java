import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class LombokTest {

    private String name;
    private int age;

    public static void main(String[] args) {
        LombokTest test = LombokTest.builder()
                .name("Test")
                .age(20)
                .build();

        System.out.println(test.getName());
        System.out.println(test.getAge());
    }
}