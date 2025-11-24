import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'dtbt6yj4m',
  api_key: process.env.CLOUDINARY_API_KEY || '976843131969119',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'USF8gy6kAsfZOaOgRtLKCg8rFII',
});

export default cloudinary;

