› We shall build a full stack web application with a monorepo. It will be a FastAPI application
  with a plain vanilla javascript front end that uses the FastAPI app as an api. Use python3 as the local python command to create an environment using venv at ./env. We will use a
  Sqlite3 database that will be created in the root. We will need a proper gitignore file. We will use
  a .env file for enviornment variables in the Python app, and a shadow example at .env-example.
  Our front end will be a single page app with routes. It should reload into the page that is
  shown in the address bar of the browser. It should have navigation links along the top. The top
  left should be a home link with the name of the app 'Show Linker". There should user sessions
  navigation should have link to a login page. Users should be specified by a username which
  should have the usual conventions of usernames, including no spaces, and alphumerical but
  beginning with a number, and of course unique. Users should always have an email which is unique
  as well, and which is validated in its form. Users should be created with an auto generated
  uuid. The primary key of the user should be an autoincremented integer but this should not in
  general be included in urls of the frontend or api. Instead the uuid should be used. There
  should be an admin route, and anything uder the admin route or subroutes should be treated as
  admin level interction. Users should have a level (1 for normal usual, 2 for admin, 3 for
  superadmin). The power of a superadmin exists in being able to promote normal users to admin or
  demote them to admin. The creation of users for now should be an admin route in the front end
  that is restricted to admin users in the backend. The backend server (uvicorn) should run on a
  port specified in the environment variables. The default should be port 8027. Start the server
  on port 8027 for local testing. Make sure bcrypt library is installed. User passwords should obey the typical coventions of such apps.
  The login form and create user form should offer a toggle to show or hide the password in the
  form, which always starts as hidden.  There should be an admin route in the front end which
  lists the users. A drop link in the form should allow admin users to insert new user with
  username, email, and password. In this form and all others for updates and entity creation, make
  the submit button be disabled until the required form fields are not empty. Cancel button should
  reset the form except when specified in specific cases. Updated the add-user Cancel behavior so it exits edit mode and collapses the form back to the
  default view. Make the add-user toggle to switch labels between “Add user” and “Close,” and keep it in sync when Cancel collapses the form. Editing any form should clear any existing
  error message. If API call detects a session is stale, the frone end should invalidate its own
  user session and reset the app to a logged out state. Start with user with username
  'matthewtrump', password 'Eagle123', and email 'matthew.trump@gmail.com' inserted into the
  database and ready to be used. Make an icon toggle in the navigation bar to go from light mode to dark mode in the app. Make the icon toggle using inline SVGs (sun/moon) so the icon is always visible, with colors driven by CSS variables.

  We will want a logged in user of any type to be able to access their profile page through a front end
  route /profile. For the time being it will simply display a page with a table showing username,
  email, and level (user, admin, superadmin). These should be available through a background
  route /api/profile which returns the details of the current logged in user (minus password of
  course).

  Let the admin list-users page link the usernames to an admin level user profile page for that user, which will  display username, email, uuid, id (primary key). Have a button to return the users table.

   add breadcrumb navigation linking Home, Admin, and Users on the admin user profile page,
  plus an inline section allowing superadmins to update user levels via select and button using the
  existing level update API. Editing other fields is unclear or unsupported, so I'll limit direct
  edits to user level changes with appropriate access control and styling.