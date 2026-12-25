-- Remove development dummy @aerohub.aero users while keeping real registered/Google accounts
DELETE FROM users WHERE email LIKE '%@aerohub.aero';
