
const User = require('../models/model')
const nodemailer = require('nodemailer');
const crypto = require('crypto');


const transporter = nodemailer.createTransport({
    service:'gmail',
    auth:{
        user:'barmanshanto184@gmail.com',
        pass:'ysbt oonh auxe qaoe'
    }
});

//generateOTP 
const generateOTP =()=>crypto.randomInt(100000, 999999).toString();

//Register User and Send OTP
exports.register = async(req, res)=>{
    try{
        const {name, email, password} = req.body;
        let user = await User.findOne({email});

        if (user)return res.status(400).json({message:'User already exists'})

        const otp = generateOTP();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

        user = new User({name, email, password, otp, otpExpiry});
        await user.save();

        await transporter.sendMail({
            from:'barmanshanto184@gmail.com',
            to:email,
            subject:'OTP verification',
            text:`Your OTP is:${otp}`
        });
        res.status(201).json({message:'User registered. Please verify OTP sent to email.'});
    }catch(error){
        res.status(500).json({message:'Error registering user', error})
    }
}

//Verify OTP
exports.verifyOTP = async (req, res) => {
    console.log("Headers:", req.headers);

  try {
    // console.log("Req body:", req.body);  // debug

    const { email, OTP, otp } = req.body;
    const receivedOtp = otp || OTP;

    if (!email || !receivedOtp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const user = await User.findOne({ email });

    if (!user) return res.status(400).json({ message: "User not found" });
    if (user.isVerified) return res.status(400).json({ message: "User already verified" });

    // OTP mismatch / expired
    if (String(user.otp) !== String(receivedOtp)) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (user.otpExpiry < new Date()) {
      return res.status(400).json({ message: "OTP expired" });
    }

    // success
    user.isVerified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();

    res.json({ message: "Email verified successfully" });

  } catch (error) {
    console.log("Verify OTP error:", error); // REAL ERROR HERE
    res.status(500).json({ message: "Error verifying OTP", error: String(error) });
  }
};



//Resed OTP


exports.resendOTP = async (req, res)=>{
    try{
        const{email}= req.body;
        const user = await User.findOne({email});

        if(!user) return res.status(400).json({message:'User not found'});
        if(user.isVerified) return res.status(400).json({message:`User already verified`})

        const otp = generateOTP();

        user.otp = otp;
        user.otpExpiry = new Date(Date.now()+ 10 * 60 * 1000);
        await user.save();

        await transporter.sendMail({
            from:'barmanshanto184@gmail.com',
            to:email,
            subject:'Resend OTP Verification',
            text:`Your new OTP is:${otp}`
        })
        res.json({message:`OTP resent successfully.`});
    }catch(error){
        res.status(500).json({message:`Error resending OTP`, error})
    }
}



//login User
exports.login = async(req, res)=>{
    try {
        const {email, password} = req.body;
        const user = await User.findOne({email});

        if (!user)return res.status(400).json({message: 'User not found'});
        if (user.password !== password) return res.status(400).json({message:'Incorrect password'});

        if(!user.isVerified){
            return res.status(400).json({message:'Email not vdrified. Please verify OTP.'})
        }
        req.session.user = {id:user._id, email:user.email, name:user.name};
        res.json({message:'Login successful'});
    }catch(error){
        res.status(500).json({message:'Error loggin in', error});
    }
}

exports.logout = (req, res) => {

    // Check user exists in session
    if (!req.session.user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    // Destroy session
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                message: 'Error logging out'
            });
        }

        res.clearCookie('connect.sid'); // Optional: clear session cookie

        return res.json({
            message: 'Logout successfully'
        });
    });
};


//Dashboard 
exports.dashboard = async(req, res)=>{
    res.json({message:`welcome to the dashboard, ${req.session.user.name}`})
}