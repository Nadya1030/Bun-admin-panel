CREATE DATABASE IF NOT EXISTS kampus;
USE kampus;

CREATE TABLE IF NOT EXISTS jurusan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama_jurusan VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS mahasiswa (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100),
  angkatan INT,
  jurusan_id INT,
  CONSTRAINT fk_jurusan FOREIGN KEY (jurusan_id) REFERENCES jurusan(id)
);

INSERT INTO jurusan (nama_jurusan) VALUES
  ('Sistem Informasi'),
  ('Informatika'),
  ('Teknik Komputer');

INSERT INTO mahasiswa (nama, angkatan, jurusan_id) VALUES
  ('Andi', 2022, 1),
  ('Siti', 2023, 2),
  ('Budi', 2021, 3);
