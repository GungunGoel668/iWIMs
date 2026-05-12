import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';

mongoose.connect('mongodb://127.0.0.1:27017/wims_auth')
.then(async () => {

  const db = mongoose.connection.db;

  const exportFolder = path.resolve('./seed');

  // create seed folder if not exists
  if (!fs.existsSync(exportFolder)) {
    fs.mkdirSync(exportFolder);
  }

  // get all collections
  const collections = await db.collections();

  // export each collection
  for (const collection of collections) {

    const collectionName = collection.collectionName;

    console.log(`Exporting ${collectionName}...`);

    const data = await db
      .collection(collectionName)
      .find({})
      .toArray();

    // remove _id for portability
    const cleanedData = data.map(item => {
      delete item._id;
      return item;
    });

    const filePath = path.join(
      exportFolder,
      `${collectionName}.json`
    );

    fs.writeFileSync(
      filePath,
      JSON.stringify(cleanedData, null, 2)
    );

    console.log(`${collectionName}.json exported`);
  }

  console.log('\nAll collections exported successfully');

  process.exit();
})
.catch(err => {
  console.log('Export Error:', err);
});