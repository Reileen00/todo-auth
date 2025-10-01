const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");

const app = express();
const JWT_SECRET="secret";
const port = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

let users=[];
let todos={};

app.get("/signup",(req,res)=>{
    const username=req.query.username;
    const password=req.query.password;
    if(!username||!password) return res.status(400).json({message:"missing fields!"});
    const user = users.find(u=> u.username===username);
    if(user) return res.status(409).json({message:"user already exists!"});
    users.push({username,password});
    todos[username]=[];
    res.json({message:"signup successful!"});
});

app.get("/login",(req,res)=>{
    const username = req.query.username;
    const password = req.query.password;
    const finduser=users.find(u=> u.username === username && u.password ===password);
    if(!finduser)return res.status(401).json({message:"unauthorized"});
    const token = jwt.sign({username},JWT_SECRET,{expiresIn:"1h"});
    res.json({message:"login successful!",token});
});

function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "unauthorized" });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "unauthorized" });
  }
}


app.get("/todos",auth,(req,res)=>{
    res.json(todos[req.user.username]);
});

app.post("/todos",auth,(req,res)=>{
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: "Text required" });
    const newTodo = { id: Date.now(), text, done: false };
    todos[req.user.username].push(newTodo);
    res.json(newTodo);
});

app.listen(port,()=>{
    console.log(`server started at http://localhost:${port}`);
});

