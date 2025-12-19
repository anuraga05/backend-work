const express = require('express');
const app = express();

const mongoose =require("mongoose");
const jwt =require("jsonwebtoken");
const JWT_SECRET = "mysecretkey";
const bcrypt = require("bcryptjs");
app.use(express.json());

// MongoDB connection
mongoose.connect("mongodb://localhost:27017/kongu")
.then(()=>console.log("MongoDB Connected"))
.catch(err=>console.log(err));
// Schema definition and model creation
const data = new mongoose.Schema({
    rollno:{
        type:Number,
        required:true,
        unique:true
    },
    name:
    {   
        type:String,
        required:true
    },
    password:{
        type:String,
        required:true
    },
    tamil:{
        type:Number,
        required:true
    },
    english:{
        type:Number,
        required:true},
    maths:{
        type:Number,
        required:true
    },
    science:{
        type:Number,
        required:true
    },
    social:{
        type:Number,
        required:true
    }
});
const Person = mongoose.model("task",data);
//--------------bcrypt-----------
//--------------register with hashed password-----------
app.post("/registerhashma",async(req,res)=>{
    try{
    const{rollno,name,password,tamil,english,maths,science,social}=req.body;
    const hashedPassword = await bcrypt.hash(password,8);
    const person =new Person({
        rollno,
        name,
        password:hashedPassword,
        tamil,
        english,
        maths,
        science,
        social
    });
    await person.save();
    res.status(201).json({message:"Registed Succesfully"});
    }
    catch(err)
   {
    res.status(500).json({error:err.message});
   }    
});
//--------------login with hashed password-----------
app.post("/loginhashma",async(req,res)=>{
    try{
    const{rollno,password}=req.body;
    const user = await Person.findOne({rollno});
    const isMatch = await bcrypt.compare(password,user.password);
    const token = jwt.sign(
        {rollno:user.rollno},
        JWT_SECRET,
        {expiresIn:"1h"}
    
    );
    res.json({token,username:user.name,rollno:user.rollno,tamil:user.tamil,english:user.english,
    maths:user.maths,science:user.science,social:user.social
    });
    }
    catch(err){
        res.status(500).json({error:err.message});
    }
});
//--------------verify token-----------
const authMiddleware = (req,res,next)=>{
    const authHeader = req.headers.authorization;
    const token = authHeader.split(" ")[1];
    try{
        req.user = jwt.verify(token,JWT_SECRET);
        next();
    }
    catch{
        res.status(401).json({message:"Invalid or expired token"});
    }
};
app.get("/verifytoken",authMiddleware,(req,res)=>{
    res.json({message:"Token valid",user:req.user});
});
app.listen(3000,()=>{
    console.log("Server is running on port 3000");
});