const mongoose =require( "mongoose");


const userSchema = new mongoose.Schema({
    name:{type:String,requird:true},
    email:{type:String, require:true, unique:true},
    password:{type:String, require:true},
    otp:{type:String},
    otpExpiry:{type: Date},
    isVerified:{type:Boolean, default:false},
  
    
}, {timestamps:true})

const User = mongoose.model("User", userSchema);
module.exports = User;