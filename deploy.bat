@echo off
echo ===================================================
echo   BharaGhor Firebase Deployment Helper
echo ===================================================
echo.
echo Step 1: Authenticating with your Google/Firebase account...
echo.
call npx firebase-tools login
echo.
echo Step 2: Deploying Firestore and Hosting (bypassing Storage)...
echo.
call npx firebase-tools deploy --only hosting,firestore
echo.
echo ===================================================
echo   Deployment Process Completed!
echo   Open: https://bharaghor-e806a.web.app
echo ===================================================
echo.
pause
