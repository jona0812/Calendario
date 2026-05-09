import mongoose from "mongoose";
import db from "../keys";
import { success, error } from "consola";

(async () => {

    try {

        await mongoose.connect(db.MONGODB_URI);

        success({ message: `LA DB ESTA CONECTADA a: ${db.MONGODB_URI}`, badge: true });

    } catch (err) {

        console.error(error({ message: err, badge: true }));

    }

})();