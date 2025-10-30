const { faker } = require('@faker-js/faker');
const mysql = require('mysql2');
const express = require("express");
const app = express();
const path = require("path");
const methodOverride = require("method-override");
const {v4:uuid} = require("uuid");

app.use(methodOverride("_method"));
app.use(express.urlencoded({extended : true}));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  database: 'database-name',
  password : 'password@123'
});

let getRandomUser = () => {
  return [
    faker.string.uuid(),
    faker.internet.username(),
    faker.internet.email(),
    faker.internet.password(),
  ];
};

// Home Route
app.get("/", (req, res) => {
  let q = `SELECT COUNT(*) FROM user`;
  try {
    connection.query(q, (err, result) => {
      if(err) throw err;
      let count = result[0]["COUNT(*)"];
      res.render("home.ejs", {count});
    });
  } catch(err) {
    console.log(err);
    res.send("Some error in the Database");
  }
});

// Show Route
app.get("/user", (req, res) => {
  let q = `SELECT * FROM user`;
  try {
    connection.query(q, (err, result) => {
      if(err) throw err;
      res.render("showusers.ejs", {result});
    });
  } catch(err) {
    console.log(err);
    res.send("Some error in the Database");
  }
});

// Edit Route
app.get("/user/:id/edit", (req, res) => {
  let {id} = req.params;
  let q = `SELECT * FROM user WHERE id = '${id}'`;
  
  try {
    connection.query(q, (err, result) => {
      if(err) throw err;
      let user = result[0];
      console.log(result);
      res.render("edit.ejs", {user});
    });
  } catch(err) {
    console.log(err);
    res.send("Some error occured in the DB");
  }
});

// Update Route
app.patch("/user/:id", (req, res) => {
  let {id} = req.params;
  let {password : formPassword, username : newUsername} = req.body;
  let q = `SELECT * FROM user WHERE id = '${id}'`;
  
  try {
    connection.query(q, (err, result) => {
      if(err) throw err;
      let user = result[0];
      if(formPassword != user.password) {
        res.send("Wrong password");
      } else {
        let q2 = `UPDATE user SET username = '${newUsername}' WHERE id = '${id}'`;
        connection.query(q2, (err, result) => {
          if(err) throw err;
          res.redirect("/user");
        });
      }
    });
  } catch(err) {
    console.log(err);
    res.send("Some error occured in the DB");
  }
})

//Adding Route 
app.get("/user/add", (req, res) => {
  try {
      // if(err) throw err;
      res.render("add.ejs");
  } catch(err) {
    console.log(err);
    res.send("Some error occured.");
  }

});

app.post("/user", (req, res) => {
  let id = uuid();
  let {username, email, password} = req.body;
  let q = `INSERT INTO user (id, username, email, password) VALUES ("${id}", "${username}", "${email}", "${password}")`;
  try {
    connection.query(q, (err, result) => {
      if(err) throw err;
      res.redirect("/user");
    });
  } catch(err) {
    console.log(err);
    res.send("Some error occured in the DB");
  }

});

app.listen("8080", () => {
  console.log("app is listening to port 8080");
});
