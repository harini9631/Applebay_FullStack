package com.applebay.applebay_backend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.applebay.applebay_backend.dto.StudentRegistrationRequest;
import com.applebay.applebay_backend.repository.StudentRepository;
import com.applebay.applebay_backend.service.StudentService;

class StudentServiceTest {

    private StudentRepository studentRepository;
    private StudentService studentService;

    @BeforeEach
    void setUp() {
        studentRepository = mock(StudentRepository.class);
        studentService = new StudentService(studentRepository);
    }

    @Test
    void shouldRejectEmptyNic() {
        StudentRegistrationRequest request = createRequest("   ");

        IllegalArgumentException exception = assertThrows(
            IllegalArgumentException.class,
            () -> studentService.registerStudent(request)
        );

        assertEquals("NIC number is required", exception.getMessage());
    }

    @Test
    void shouldRejectDuplicateNic() {
        StudentRegistrationRequest request =
            createRequest("200278945612");

        when(studentRepository.existsByNormalizedNicNo("200278945612"))
            .thenReturn(true);

        IllegalArgumentException exception = assertThrows(
            IllegalArgumentException.class,
            () -> studentService.registerStudent(request)
        );

        assertEquals(
            "NIC number already registered",
            exception.getMessage()
        );

        verify(studentRepository)
            .existsByNormalizedNicNo("200278945612");
    }

    @Test
    void shouldRejectNegativePageNumber() {
        IllegalArgumentException exception = assertThrows(
            IllegalArgumentException.class,
            () -> studentService.searchStudents("Kamal", -1, 10)
        );

        assertEquals(
            "Page number cannot be negative",
            exception.getMessage()
        );
    }

    @Test
    void shouldRejectInvalidPageSize() {
        IllegalArgumentException exception = assertThrows(
            IllegalArgumentException.class,
            () -> studentService.searchStudents("Kamal", 0, 101)
        );

        assertEquals(
            "Page size must be between 1 and 100",
            exception.getMessage()
        );
    }

    private StudentRegistrationRequest createRequest(String nic) {
        return new StudentRegistrationRequest(
            "Kamal",
            "Perera",
            nic,
            "kamal.unit@example.com",
            "0771234567",
            "Colombo",
            java.time.LocalDate.of(2002, 5, 15)
        );
    }
}
