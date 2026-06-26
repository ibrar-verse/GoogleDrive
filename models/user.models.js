const mongoose = require('mongoose');
 const userSchema = new mongoose.Schema({
  username: { type: String, required: true ,trim:true,minlength:2,maxlength:30,unique:true},
  email: { type: String, required: true, unique: true ,minlength:5,maxlength:50,trim:true},
  password: { type: String, required: true,minlength:6,maxlength:100,trim:true} }
);

const User = mongoose.model('User', userSchema);
module.exports = User;