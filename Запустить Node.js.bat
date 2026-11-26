@echo off
FOR /f "tokens=*" %%i IN ('fnm env --use-on-cd') DO CALL %%i
fnm use 26
echo Node.js 26 готов к работе!
cmd /k
