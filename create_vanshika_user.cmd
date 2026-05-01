@echo off
:: Batch script to create a new user account "vanshika"
:: Run this script as Administrator

echo ========================================
echo Creating new user account: vanshika
echo ========================================

:: Create the new user (without password)
net user /add vanshika *

if %errorlevel% neq 0 (
    echo Failed to create user account.
    pause
    exit /b 1
)

echo User account created successfully!

:: Add to Administrators group
net localgroup administrators vanshika /add

if %errorlevel% neq 0 (
    echo Warning: Could not add to administrators group.
) else (
    echo Added to Administrators group successfully!
)

echo ========================================
echo Done! Please do the following:
echo 1. Log out of your current account
echo 2. Log in with the new account: vanshika
echo 3. Copy your files from C:\Users\vansh to C:\Users\vanshika
echo ========================================

pause
