create table Students (
    student_id bigint generated always as identity primary key,
    student_number varchar(20) unique not null,
    first_name varchar(50) not null,
    last_name varchar(50) not null,
    nic_no varchar(20) unique not null,
    email varchar(100) unique not null,
    tp_number varchar(15) not null,
    address text not null,
    date_of_birth date not null,
);

create table Courses (
    course_id bigint generated always as identity primary key,
    course_code varchar(20) unique not null,
    course_name varchar(100) not null,
    is_active boolean not null default true,
    duration_months integer not null,
    course_fee numeric(10, 2) not null,
    check (duration_months > 0),
    check (course_fee >= 0)
);

create table Batches (
    batch_id bigint generated always as identity primary key,
    batch_code varchar(30) unique not null,
    course_id bigint not null,
    start_date date not null,
    end_date date not null,
    foreign key (course_id) references courses(course_id),
    check (end_date >= start_date)
    constraint uq_batches_batch_course unique (batch_id, course_id)
);

create table Enrollments (
    enrollment_id bigint generated always as identity primary key,
    student_id bigint not null,
    course_id bigint not null,
    batch_id bigint not null,
    enrollment_date date not null default current_date,

    foreign key (student_id) references students(student_id),
    foreign key (course_id) references courses(course_id),

    constraint fk_enrollment_batch_course
        foreign key (batch_id, course_id)
        references batches(batch_id, course_id),

    constraint uq_student_course
        unique (student_id, course_id)
);

create table Attendance (
    attendance_id bigint generated always as identity primary key,
    enrollment_id bigint not null,
    attendance_date date not null,
    status varchar(10) not null,

    foreign key (enrollment_id)
        references enrollments(enrollment_id),

    check (status in ('present', 'late', 'absent')),

    unique (enrollment_id, attendance_date)
);


create table Payments (
    payment_id bigint generated always as identity primary key,
    enrollment_id bigint not null,
    receipt_number varchar(30) unique not null,
    amount numeric(10,2) not null,
    payment_date date not null default current_date,

    foreign key (enrollment_id)
        references enrollments(enrollment_id),

    check (amount > 0)
);
