@echo off
FOR /f "tokens=*" %%z IN ('fnm env --use-on-cd') DO CALL %%z
fnm use 26
npm run dev
cmd /k

