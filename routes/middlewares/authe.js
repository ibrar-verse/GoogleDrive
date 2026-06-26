const jwt=require('jsonwebtoken');
 function authenticateToken(req,res,next){
  const cookieHeader = req.headers.cookie || '';
  const tokenMatch = cookieHeader.match(/(?:^|; )token=([^;]+)/);
  const token = tokenMatch ? decodeURIComponent(tokenMatch[1]) : null;
  if(!token){
    return res.redirect('/login');
  }
  try{
    const decoded=jwt.verify(token,process.env.JWT_SECRET);
    req.user=decoded;
    next();
  }catch(err){
    res.clearCookie('token');
    return res.redirect('/login');
  }
}
module.exports=authenticateToken;