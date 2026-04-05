CREATE DATABASE IF NOT EXISTS zoutil_user_db;
CREATE DATABASE IF NOT EXISTS zoutil_tool_db;
CREATE DATABASE IF NOT EXISTS zoutil_borrow_db;

CREATE USER IF NOT EXISTS 'zoutil_user_service'@'%' IDENTIFIED BY 'zoutil_user_service_pass';
CREATE USER IF NOT EXISTS 'zoutil_tool_service'@'%' IDENTIFIED BY 'zoutil_tool_service_pass';
CREATE USER IF NOT EXISTS 'zoutil_borrow_service'@'%' IDENTIFIED BY 'zoutil_borrow_service_pass';

GRANT ALL PRIVILEGES ON zoutil_user_db.* TO 'zoutil_user_service'@'%';
GRANT ALL PRIVILEGES ON zoutil_tool_db.* TO 'zoutil_tool_service'@'%';
GRANT ALL PRIVILEGES ON zoutil_borrow_db.* TO 'zoutil_borrow_service'@'%';

FLUSH PRIVILEGES;