const express=require('express');
const app=express();
const userRoutes=require('./routes/user.routes');
const dotenv=require('dotenv');
const indexRoutes=require('./routes/index.routes');
dotenv.config();
const cookieParser=require('cookie-parser');
const connectDB=require('./config/db');
const jwt=require('jsonwebtoken');
connectDB();
app.set('view engine','ejs');
// parse urlencoded form bodies (for form submissions)
app.use(express.urlencoded({ extended: true }));
// parse JSON bodies (for API requests)
app.use(express.json());
app.use(cookieParser());
app.use('/',indexRoutes);
app.use(userRoutes);
app.use('/user',userRoutes);
app.get('/',(req,res)=>{
  const cookieHeader = req.headers.cookie || '';
  const tokenMatch = cookieHeader.match(/(?:^|; )token=([^;]+)/);
  const token = tokenMatch ? decodeURIComponent(tokenMatch[1]) : null;

  if (token) {
    try {
      jwt.verify(token, process.env.JWT_SECRET);
      return res.redirect('/home');
    } catch (error) {
      res.clearCookie('token');
    }
  }

  return res.redirect('/login');
});
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});