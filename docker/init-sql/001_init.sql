-- Database creation is handled by EF Core EnsureCreated
-- This file is for manual seeding if needed

IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'AfetYonetimDb')
BEGIN
    CREATE DATABASE AfetYonetimDb;
END
GO

USE AfetYonetimDb;
GO

-- Seed admin user (password is not stored since SMS OTP is the auth method)
-- INSERT INTO Users (Id, Phone, Name, Role, ReputationScore, CreatedAt, IsActive)
-- VALUES (NEWID(), '+905551234567', 'Admin User', 'ADMIN', 100, GETUTCDATE(), 1);
GO
