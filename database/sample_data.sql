-- Applebay Institute
-- Sample Data for Database Testing
-- Generates 350 sample student records
-- For use with a newly created, empty students table

INSERT INTO students (
    student_number,
    first_name,
    last_name,
    nic_no,
    email,
    tp_number,
    address,
    date_of_birth
)
SELECT
    'AB2026-' || LPAD(n::text, 4, '0'),
    'Student' || n,
    'Test',
    'TESTNIC' || LPAD(n::text, 6, '0'),
    'student' || n || '@example.com',
    '077' || LPAD(n::text, 7, '0'),
    'Sample Address ' || n,
    DATE '2000-01-01' + (n % 1000)
FROM generate_series(1, 350) AS n;
