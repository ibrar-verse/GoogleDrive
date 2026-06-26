const express=require('express');
const router=express.Router();
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const fileModel=require('../config/file.models');
const uploadDir = path.join(__dirname, '..', 'uploads');
const authenticateToken = require('./middlewares/authe');
if (!fs.existsSync(uploadDir)) {
	fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
	destination: (req, file, cb) => cb(null, uploadDir),
	filename: (req, file, cb) => {
		const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
		cb(null, `${uniqueSuffix}-${file.originalname}`);
	},
});

const upload = multer({ storage });


router.get('/home', authenticateToken, async (req, res) => {
	try {
		const files = await fileModel
			.find({ user: req.user.userId })
			.populate('user', 'username email')
			.sort({ createdAt: -1 });

		res.render('home', {
			uploaded: req.query.uploaded || '',
			user: req.user,
			files,
		});
	} catch (error) {
		console.error(error);
		return res.status(500).send('Error loading home page.');
 	}
});

router.post('/upload', authenticateToken, upload.single('file'), async (req, res) => {
	if (!req.file) {
		return res.status(400).send('Please choose a file before uploading.');
	}

	try {
		const newFile = new fileModel({
			filename: req.file.filename,
			path: req.file.path,
			originalname: req.file.originalname,
			user: req.user.userId
		});
		await newFile.save();
		return res.redirect(`/home?uploaded=${encodeURIComponent(req.file.originalname)}`);
	} catch (error) {
		console.error(error);
		return res.status(500).send('Error saving file information.');
	}
});

router.get('/download/:id', authenticateToken, async (req, res) => {
	try {
		const file = await fileModel.findOne({ _id: req.params.id, user: req.user.userId });

		if (!file) {
			return res.status(404).send('File not found.');
		}

		return res.download(file.path, file.originalname);
	} catch (error) {
		console.error(error);
		return res.status(500).send('Error downloading file.');
	}
});
module.exports=router;