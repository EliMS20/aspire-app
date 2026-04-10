<h1>Aspire daycare management app </h1>

<h2>Tech Stack</h2>

- **Frontend:** React Native + Expo, NativeWind (Tailwind-style classes)
- **State management:** Zustand (with AsyncStorage persistence)
- **Backend:** Node.js + Express
- **Database:** MySQL
- **Auth:** Firebase Authentication

<h2>INITIAL SETUP (REQUIRED)</h2>

<h3>Database setup</h3>

**This application will only function on a locally hosted mySQL server**<br>
Set up your database using **current_schema.sql**<br>
**WARNING: THE SCHEMA IS NAMED 'cmpt354'; EITHER RENAME THE SCHEMA INSIDE <code>current_schema.sql</code> OR ENSURE YOU HAVE NO CONFLICTING DATABASES**<br>

```bash
# inside the mySQL CLI
# THIS IS THE RECOMMENDED OPTION FOR WINDOWS (i.e. do everything directly in the mySQL CLI)
mysql> SOURCE aspire-app/current_schema.sql; # ensure to correctly configure your directory

# example directory: /path/to/aspire-app/current_schema.sql
# example directory (windows): C:/Users/user/aspire-app/current_schema.sql
```
or

```bash
# WARNING: THIS IS A BASH COMMAND
mysql -u your_username -p < aspire-app/current_schema.sql # ensure to correctly configure your directory

# example directory: /path/to/aspire-app/current_schema.sql
```

<h3>Environment Variables</h3>

Create a **copy** of **env.example** and rename the copy to **.env**<br>
Inside **.env** configure **DB_USER** and **DB_PASSWORD**<br>
**NOTE: IF YOU RENAMED THE SCHEMA WHEN SETTING UP THE DATABASE WITH <code>current_schema.sql</code> ENSURE TO CONFIGURE <code>DB_DATABASE=</code> AS WELL**


```bash
DB_HOST=localhost
DB_USER=root # your username
DB_PASSWORD= # the mysql password for your user
DB_DATABASE=cmpt354
PORT=3000
```

<h3>Installing dependencies</h3>

**PREREQUISITE: Ensure you have node.js and npm installed on your system**<br>
Run the following inside <code>aspire-app/</code>

```bash
npm install # run this inside the aspire-app/ directory
```

<h2>RUNNING THE APPLICATION</h2>

**PREREQUISITE: Ensure your mySQL server is already running**<br>

<h3>Part 1: Starting up the application in the terminal</h3>

**START TWO TERMINAL INSTANCES OF THE <code>aspire-app/</code> DIRECTORY**

Terminal 1:
```bash
npx expo start
# let the command fully render everything first
# you will be given a prompt and a list of instructions when rendering is complete
# enter w into the prompt once rendering finishes
# note that it will take a little bit to load everything once you enter w
```

Terminal 2:
```bash
node server.js
```

<h3>Part 2: Inside the web browser</h3>

Once you have finished running all the necessary commands, you should be greeted with a **login** page in your browser.<br>
You can try the following accounts:
- Sample manager account: sarah@daycare.com, password123
- Sample parent account: alice@example.com, password123

**NOTE THAT THE SIGN-UP PAGE HAS NOT BEEN IMPLEMENTED CORRECTLY AS OF APRIL 10, 2026.**<br>
**DO NOT ATTEMPT TO USE IT AS IT WILL NOT WORK; ONLY THE LOGIN PAGE WORKS AS INTENDED.**

<h2>SCREENSHOTS</h2>

<h3>Manager Account</h3>

<img src="screenshots/manager_home.png">

<img src="screenshots/manager_people.png">

<img src="screenshots/manager_routes.png">

<img src="screenshots/manager_events.png">

<h3>Parent Account</h3>

<img src="screenshots/parent_home.png">

<img src="screenshots/parent_children.png">

<img src="screenshots/parent_child_absence.png">

<img src="screenshots/parent_profile.png">
