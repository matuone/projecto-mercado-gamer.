const mongoose = require("mongoose");

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn(
      "[db] MONGODB_URI no definida. Solo endpoints sin base de datos (ej. Steam)."
    );
    return false;
  }

  await mongoose.connect(uri);
  console.log("[db] Conectado a MongoDB");
  return true;
}

module.exports = { connectDatabase };
