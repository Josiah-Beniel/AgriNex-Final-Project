import lombok.Data;
import lombok.Builder;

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