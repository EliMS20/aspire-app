Aspire daycare management app

first setup database with mysql (can use the current_schema.sql file)
Make srue that any changes you make to the database are added to current_schema.sql file

find your wireless lan address using ipconfig (this is for windows not sure about other OS)

IF YOU WANT TO USE YOUR PHONE (optional)
change the ROOT of the urls in fetch() calls to http://your_wireless_lan_ip:3000
- we can't use localhost because it's a mobile app, which requires a wireless connection
- DO NOT change what comes after :3000
- e.g. if there's something like ...:3000/page, don't remove /page in the url
- can find this in ipconfig (windows); look for wireless LAN IPv4 address

If you're only using the web browser to code
- leave fetch calls as http://localhost:3000/...

go to env.example, configure all the values you need to configure except for PORT
rename env.example to .env

host the mysql server (watch tutorial or something if you dont know how)

for expo development server:
1) run npm install (make sure to run npm audit fix if it mentions vulnerabilities)
2) run npx expo start
3) press w in terminal (opens web development view)

to host node js server:
1) node server.js

if you're lost and don't know where to go:
- app/  contains the react native pages
- server.js is where the main backend logic goes, but i'd suggest making your own modules and then importing them into server.js
- current_schema.sql is where you go to modify the database if needed (not good practice to store it here but this a toy app)
- this project uses nativewind, so you can use tailwind-style styling in your react native pages
- note that we use zustand for data persistance upon login (just google or ask AI how it works)