import 'dotenv/config';

export default {
    PORT: process.env.PORT || 3000,
    MONGODB_HOST: process.env.MONGODB_HOST || "localhost",
    MONGODB_DATABASE: process.env.MONGODB_DB || "cem-db_calendario",
    MONGODB_URI: `mongodb://${process.env.MONGODB_HOST || "localhost"}:27017/${process.env.MONGODB_DB || "cem-db_calendario"}`,
}