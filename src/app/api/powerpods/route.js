
import { MongoClient, ObjectId } from 'mongodb';
import { verifyToken } from '@/utils/crypto';

const uri = process.env.MONGODB_URI;
console.log("Database uri", uri);
const client = new MongoClient(uri);

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  let powerpodId;

  try {
    const decoded = verifyToken(id);

    if (!decoded) {
      return new Response(JSON.stringify({ message: 'Invalid or expired Link' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    powerpodId = decoded.powerpod_id;
    console.log("Decoded powerpod_id:", powerpodId);

  } catch (error) {
    console.error('Short token verification error:', error);
    return new Response(JSON.stringify({ message: 'Invalid Link' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    await client.connect();
    const database = client.db('transactional'); // Replace with your database name
    const powerpods = database.collection('powerpods'); // Replace with your collection name

    let queryId;
    if (ObjectId.isValid(powerpodId)) {
      queryId = new ObjectId(powerpodId);
    } else {
      queryId = powerpodId;
    }
    console.log("Query ID before database call:", queryId);
    const query = { _id: queryId }; // Assuming _id is a MongoDB ObjectId
    const powerpod = await powerpods.findOne(query);

    if (powerpod) {
      return new Response(JSON.stringify(powerpod), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    } else {
      return new Response(JSON.stringify({ message: 'Powerpod not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  } catch (error) {
    console.error('Database error:', error);
    return new Response(JSON.stringify({ message: 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  } finally {
    await client.close();
  }
}
