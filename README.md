Aspire daycare management app

first setup database with mysql

find your wireless lan address using ipconfig (this is for windows not sure about other OS)

change the ROOT of the urls in fetch() calls to https://your_wireless_lan_ip:3000
- we can't use localhost because it's a mobile app, which requires a wireless connection
- DO NOT change what comes after :3000
- e.g. if there's something like ...:3000/page, don't remove /page in the url

go to env.example, configure all the values you need to configure except for PORT
rename env.example to .env

host the mysql server (watch tutorial or something if you dont know how)

for expo development server:
1) run npm install
2) run npx expo start
3) use expo go
4) follow instructions in the terminal to run the app on your phone

to host node js server:
1) node server.js
