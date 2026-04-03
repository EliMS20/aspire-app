<h1>Aspire daycare management app </h1>

<h2>Tech Stack</h2>

- **Frontend:** React Native + Expo, NativeWind (Tailwind-style classes)
- **State management:** Zustand (with AsyncStorage persistence)
- **Backend:** Node.js + Express
- **Database:** MySQL
- **Auth:** Firebase Authentication

<h2>INITIAL SETUP: MUST DO THIS FIRST</h2>

<h3>For everyone</h3>
first setup your database with mysql (can use the current_schema.sql file) 
<br>

go to env.example, configure DB_PASSWORD to whatever your root password is 
- <img width="210" height="108" alt="image" src="https://github.com/user-attachments/assets/44f8fc71-2df7-4424-80ca-db73f5fd7b9d" />

RENAME env.example to .env
<br>

Ensure node.js is installed and run: <br>
<code> npm install </code>

<h3>FOR BROWSER DEVELOPMENT (RECOMMENDED)</h3>

If you're only using the web browser to code
- make fetch calls to http://localhost:3000/...
<br>

Please use browser as many features are untested on mobile

<h3>IF YOU WANT TO USE YOUR PHONE (optional) </h3>

change the ROOT of the urls in fetch() calls to http://your_wireless_lan_ip:3000
- we can't use localhost because it's a mobile app, which requires a wireless connection
- DO NOT change what comes after :3000
- e.g. if there's something like ...:3000/page, don't remove /page in the url
- can find this in ipconfig (windows); look for wireless LAN IPv4 address



<h3>RUNNING APPLICATION</h3>
host the mysql server (watch tutorial or something if you dont know how)

for expo development server:
1) run: <code> npx expo start </code>
2) press w in terminal (opens web development view) (scan qr code or follow other instructions if using phone)

to host node js server:
1) <code>node server.js</code>

sample parent account:
- use alice@example.com, password123

<h2> if you're lost and don't know where to go: </h2>

react native views: 
- app/  contains the react native pages
- <img width="210" height="142" alt="image" src="https://github.com/user-attachments/assets/7c63136a-3bc3-498d-92ee-db5c8ccd5503" />

node.js backend stuff:
- server.js is where the main backend logic goes, but i'd suggest making your own modules and then importing them into server.js
- <img width="110" height="42" alt="image" src="https://github.com/user-attachments/assets/175838db-c675-47f7-ba83-97b89d9ae9e9" />
- server_routes/ : put your server modules here
- <img width="175" height="94" alt="image" src="https://github.com/user-attachments/assets/33db8d39-7934-4f79-b375-15656e90fcf5" />
- api documentation: https://docs.google.com/document/d/1Tsv1d3kw3IBC__K8yhbUJsGE9Z7YkeCVyIeblX6_k3o/edit?tab=t.0

sql schema:
- current_schema.sql is where you go to modify the database if needed (not good practice to store it here but this a toy app)
- make sure to push schema changes as soon as you can so everyone can see the changes to the schema
- <img width="124" height="24" alt="image" src="https://github.com/user-attachments/assets/a1f94117-125c-467d-876f-e100cc1c74a8" />

data persistence across tabs:
- store/ : note that we use zustand for data persistence upon login (just google or ask AI how it works), code for it goes in
- <img width="180" height="51" alt="image" src="https://github.com/user-attachments/assets/6ff16029-bf85-437b-85f1-fef726ab32ad" />

additional info:
- this project uses nativewind, so you can use tailwind-style styling in your react native pages

