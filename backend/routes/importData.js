import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';

mongoose.connect('mongodb://127.0.0.1:27017/wims_auth')
.then(async () => {

  const db = mongoose.connection.db;

  const seedFolder = path.resolve('./seed');

  const files = fs.readdirSync(seedFolder);

  for (const file of files) {

    if (file.endsWith('.json')) {

      const collectionName = file.replace('.json', '');

      console.log(`Importing ${collectionName}...`);

      const data = JSON.parse(
        fs.readFileSync(
          path.join(seedFolder, file),
          'utf8'
        )
      );

      await db.collection(collectionName).deleteMany({});

      if (data.length > 0) {
        await db.collection(collectionName).insertMany(data);
      }

      console.log(`${collectionName} imported`);
    }
  }

  console.log('\nAll collections imported successfully');

  process.exit();
})
.catch(err => {
  console.log('Import Error:', err);
});