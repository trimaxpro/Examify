const mongoose = require('mongoose');
const Test = require('./models/Test');
const Question = require('./models/Question');
const User = require('./models/User');
require('dotenv').config();

const questions = [
  // 1-15: MongoDB
  { questionText: 'Which command inserts a document into a collection named users?', options: [{ text: 'db.users.add({name: "Amit"})', isCorrect: false }, { text: 'db.users.push({name: "Amit"})', isCorrect: false }, { text: 'db.users.insertOne({name: "Amit"})', isCorrect: true }, { text: 'db.insert.users({name: "Amit"})', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'Which of these is used to find documents where age is greater than 25?', options: [{ text: 'db.users.find({age: {$gt: 25}})', isCorrect: true }, { text: 'db.users.find({age: > 25})', isCorrect: false }, { text: 'db.users.where(age > 25)', isCorrect: false }, { text: 'db.users.get({age: 25})', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'MongoDB stores data in:', options: [{ text: 'Rows', isCorrect: false }, { text: 'Arrays', isCorrect: false }, { text: 'BSON Documents', isCorrect: true }, { text: 'Tables', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'What does the drop() method do?', options: [{ text: 'Deletes a field', isCorrect: false }, { text: 'Removes a document', isCorrect: false }, { text: 'Deletes a collection', isCorrect: true }, { text: 'Deletes the database', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'Which operator matches any of the values specified in an array?', options: [{ text: '$in', isCorrect: true }, { text: '$or', isCorrect: false }, { text: '$set', isCorrect: false }, { text: '$match', isCorrect: false }], difficulty: 'medium' },
  { questionText: 'Which command shows all databases?', options: [{ text: 'show dbs', isCorrect: true }, { text: 'show databases', isCorrect: false }, { text: 'list dbs', isCorrect: false }, { text: 'db.list()', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'Which method removes a single document?', options: [{ text: 'delete()', isCorrect: false }, { text: 'remove()', isCorrect: false }, { text: 'deleteOne()', isCorrect: true }, { text: 'drop()', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'How do you update the name field to "John"? db.users.updateOne({id: 1}, {$set: {name: "John"}})', options: [{ text: 'Correct', isCorrect: true }, { text: 'Incorrect', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'Which method returns a cursor in MongoDB?', options: [{ text: 'find()', isCorrect: true }, { text: 'insertOne()', isCorrect: false }, { text: 'drop()', isCorrect: false }, { text: 'deleteMany()', isCorrect: false }], difficulty: 'medium' },
  { questionText: 'Which command removes all documents?', options: [{ text: 'deleteAll()', isCorrect: false }, { text: 'removeAll()', isCorrect: false }, { text: 'deleteMany({})', isCorrect: true }, { text: 'clear()', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'Which index type ensures field uniqueness?', options: [{ text: 'Default', isCorrect: false }, { text: 'Compound', isCorrect: false }, { text: 'Unique', isCorrect: true }, { text: 'Text', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'MongoDB is a:', options: [{ text: 'Relational DB', isCorrect: false }, { text: 'Document-oriented DB', isCorrect: true }, { text: 'Graph DB', isCorrect: false }, { text: 'Column DB', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'Which is true about ObjectId?', options: [{ text: 'String', isCorrect: false }, { text: 'Timestamp + machine ID + counter', isCorrect: true }, { text: 'Random number', isCorrect: false }, { text: 'UUID', isCorrect: false }], difficulty: 'medium' },
  { questionText: 'Which method sorts query results?', options: [{ text: 'sort()', isCorrect: true }, { text: 'orderBy()', isCorrect: false }, { text: 'arrange()', isCorrect: false }, { text: 'sequence()', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'Which method limits the number of documents returned?', options: [{ text: 'slice()', isCorrect: false }, { text: 'trim()', isCorrect: false }, { text: 'limit()', isCorrect: true }, { text: 'max()', isCorrect: false }], difficulty: 'easy' },

  // 16-30: Express.js
  { questionText: 'What is Express.js?', options: [{ text: 'Frontend library', isCorrect: false }, { text: 'MongoDB tool', isCorrect: false }, { text: 'Web application framework', isCorrect: true }, { text: 'Operating system', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'Which method defines a GET route?', options: [{ text: "app.get('/path', callback)", isCorrect: true }, { text: "app.route('/path')", isCorrect: false }, { text: "app.GET('/path', callback)", isCorrect: false }, { text: 'route.get(callback)', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'What is req.params used for?', options: [{ text: 'Query parameters', isCorrect: false }, { text: 'Route parameters', isCorrect: true }, { text: 'Headers', isCorrect: false }, { text: 'Cookies', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'How to send JSON response?', options: [{ text: 'res.sendText(data)', isCorrect: false }, { text: 'res.sendJSON(data)', isCorrect: false }, { text: 'res.json(data)', isCorrect: true }, { text: "res.send(data, 'application/json')", isCorrect: false }], difficulty: 'easy' },
  { questionText: 'What is middleware?', options: [{ text: 'Component', isCorrect: false }, { text: 'DB connection', isCorrect: false }, { text: 'Function that runs before route', isCorrect: true }, { text: 'Template', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'Which port is used by default in Express apps?', options: [{ text: '5000', isCorrect: false }, { text: '80', isCorrect: false }, { text: '3000', isCorrect: true }, { text: '27017', isCorrect: false }], difficulty: 'easy' },
  { questionText: "How to import Express? const express = require('express')", options: [{ text: 'Correct', isCorrect: true }, { text: 'Incorrect', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'How to handle errors in middleware?', options: [{ text: 'next()', isCorrect: false }, { text: 'catch()', isCorrect: false }, { text: 'next(err)', isCorrect: true }, { text: 'res.end()', isCorrect: false }], difficulty: 'medium' },
  { questionText: 'Which is true about express.static()?', options: [{ text: 'Sends HTML', isCorrect: false }, { text: 'Serves static files', isCorrect: true }, { text: 'Parses cookies', isCorrect: false }, { text: 'Creates API routes', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'What does res.status(404).send() do?', options: [{ text: 'Sends error page', isCorrect: true }, { text: 'Sends success', isCorrect: false }, { text: 'Sends redirect', isCorrect: false }, { text: 'Logs the request', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'What does body-parser middleware do?', options: [{ text: 'Parses request body', isCorrect: true }, { text: 'Parses headers', isCorrect: false }, { text: 'Parses cookies', isCorrect: false }, { text: 'Parses query string', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'Which route handles POST request?', options: [{ text: "app.post('/submit', callback)", isCorrect: true }, { text: "app.route('/submit')", isCorrect: false }, { text: "app.POST('/submit', callback)", isCorrect: false }, { text: 'route.post(callback)', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'What is req.query used for?', options: [{ text: 'POST data', isCorrect: false }, { text: 'Route params', isCorrect: false }, { text: 'Query string', isCorrect: true }, { text: 'Headers', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'What does next() do in middleware?', options: [{ text: 'Ends request', isCorrect: false }, { text: 'Moves to next middleware', isCorrect: true }, { text: 'Sends response', isCorrect: false }, { text: 'Restarts server', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'Which method handles 404 errors?', options: [{ text: 'app.use() at the end', isCorrect: true }, { text: 'app.error()', isCorrect: false }, { text: 'app.notFound()', isCorrect: false }, { text: "app.route('*')", isCorrect: false }], difficulty: 'medium' },

  // 31-45: React.js
  { questionText: 'React is a:', options: [{ text: 'MVC framework', isCorrect: false }, { text: 'Library for UI', isCorrect: true }, { text: 'Database tool', isCorrect: false }, { text: 'Backend framework', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'How do you create a component?', options: [{ text: 'function Hello() { return <h1>Hello</h1> }', isCorrect: true }, { text: 'new Component("Hello")', isCorrect: false }, { text: 'createComponent("Hello")', isCorrect: false }, { text: 'React.component("Hello")', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'Which hook is used for state?', options: [{ text: 'useEffect()', isCorrect: false }, { text: 'useRef()', isCorrect: false }, { text: 'useState()', isCorrect: true }, { text: 'useData()', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'JSX stands for:', options: [{ text: 'JavaScript XML', isCorrect: true }, { text: 'Java Syntax Extension', isCorrect: false }, { text: 'JSON XML', isCorrect: false }, { text: 'JavaScript Xtra', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'What is the purpose of key in lists?', options: [{ text: 'Track changes', isCorrect: true }, { text: 'Style elements', isCorrect: false }, { text: 'Add IDs', isCorrect: false }, { text: 'Debugging', isCorrect: false }], difficulty: 'medium' },
  { questionText: 'ReactDOM renders to:', options: [{ text: 'Backend', isCorrect: false }, { text: 'Virtual DOM', isCorrect: false }, { text: 'Real DOM', isCorrect: true }, { text: 'Database', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'Which method is used to handle side effects?', options: [{ text: 'useEffect()', isCorrect: true }, { text: 'useState()', isCorrect: false }, { text: 'useRef()', isCorrect: false }, { text: 'useMemo()', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'Which is NOT a React hook?', options: [{ text: 'useData()', isCorrect: true }, { text: 'useState()', isCorrect: false }, { text: 'useEffect()', isCorrect: false }, { text: 'useRef()', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'State updates in React are:', options: [{ text: 'Synchronous', isCorrect: false }, { text: 'Asynchronous', isCorrect: true }, { text: 'Manual', isCorrect: false }, { text: 'Instant', isCorrect: false }], difficulty: 'medium' },
  { questionText: 'Which of these is correct conditional rendering?', options: [{ text: '{isLoggedIn ? <Dashboard /> : <Login />}', isCorrect: true }, { text: 'if(isLoggedIn) {<Dashboard />} else {<Login />}', isCorrect: false }, { text: 'renderCondition(isLoggedIn)', isCorrect: false }, { text: '<Condition />', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'Props are:', options: [{ text: 'Mutable', isCorrect: false }, { text: 'Immutable', isCorrect: true }, { text: 'Optional', isCorrect: false }, { text: 'Dynamic', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'How to handle form input?', options: [{ text: 'onInput', isCorrect: false }, { text: 'onChange with useState()', isCorrect: true }, { text: 'onSubmit only', isCorrect: false }, { text: 'handleForm()', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'React uses which programming model?', options: [{ text: 'Declarative', isCorrect: true }, { text: 'Imperative', isCorrect: false }, { text: 'Procedural', isCorrect: false }, { text: 'Object-oriented', isCorrect: false }], difficulty: 'medium' },
  { questionText: 'Which method creates a React app?', options: [{ text: 'npx create-react-app', isCorrect: true }, { text: 'npm new react-app', isCorrect: false }, { text: 'react init', isCorrect: false }, { text: 'node create-react', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'React component names must start with:', options: [{ text: 'Lowercase', isCorrect: false }, { text: 'Uppercase', isCorrect: true }, { text: 'Any case', isCorrect: false }, { text: 'Snake case', isCorrect: false }], difficulty: 'easy' },

  // 46-60: Node.js
  { questionText: 'Node.js is:', options: [{ text: 'Browser-based', isCorrect: false }, { text: 'Server-side runtime', isCorrect: true }, { text: 'Database', isCorrect: false }, { text: 'Framework', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'Which method reads files in Node.js?', options: [{ text: 'fs.read()', isCorrect: false }, { text: 'fs.readFile()', isCorrect: true }, { text: 'fs.getFile()', isCorrect: false }, { text: 'file.read()', isCorrect: false }], difficulty: 'easy' },
  { questionText: "How to import built-in modules? const fs = require('fs')", options: [{ text: "const fs = require('fs')", isCorrect: true }, { text: "import fs from 'fs'", isCorrect: false }, { text: "load('fs')", isCorrect: false }, { text: "module.import('fs')", isCorrect: false }], difficulty: 'easy' },
  { questionText: 'Which module runs an HTTP server?', options: [{ text: 'net', isCorrect: false }, { text: 'http', isCorrect: true }, { text: 'server', isCorrect: false }, { text: 'socket', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'Which file is Node entry point?', options: [{ text: 'server.html', isCorrect: false }, { text: 'index.js', isCorrect: true }, { text: 'main.html', isCorrect: false }, { text: 'app.json', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'How to handle async operations?', options: [{ text: 'Callbacks', isCorrect: false }, { text: 'Promises', isCorrect: false }, { text: 'Async/await', isCorrect: false }, { text: 'All of the above', isCorrect: true }], difficulty: 'easy' },
  { questionText: 'Which method runs a server on a port?', options: [{ text: 'server.listen(3000)', isCorrect: true }, { text: 'server.run(3000)', isCorrect: false }, { text: 'server.start(3000)', isCorrect: false }, { text: 'server.port(3000)', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'Which event is fired on data received?', options: [{ text: 'data', isCorrect: true }, { text: 'receive', isCorrect: false }, { text: 'input', isCorrect: false }, { text: 'stream', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'How to install modules in Node?', options: [{ text: 'node install', isCorrect: false }, { text: 'npm install', isCorrect: true }, { text: 'install module', isCorrect: false }, { text: 'package add', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'What is package.json?', options: [{ text: 'JS file', isCorrect: false }, { text: 'Config file', isCorrect: true }, { text: 'Database file', isCorrect: false }, { text: 'Log file', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'What is process in Node.js?', options: [{ text: 'Browser object', isCorrect: false }, { text: 'Global object', isCorrect: true }, { text: 'Local variable', isCorrect: false }, { text: 'File system', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'Which method exits a process?', options: [{ text: 'exit()', isCorrect: false }, { text: 'process.exit()', isCorrect: true }, { text: 'stop()', isCorrect: false }, { text: 'end()', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'What is REPL in Node.js?', options: [{ text: 'Testing tool', isCorrect: false }, { text: 'Terminal shell', isCorrect: true }, { text: 'Debugger', isCorrect: false }, { text: 'Package manager', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'How to export a function in Node.js?', options: [{ text: 'module.exports = myFunction', isCorrect: true }, { text: 'export myFunction', isCorrect: false }, { text: 'function.export(myFunction)', isCorrect: false }, { text: 'require(myFunction)', isCorrect: false }], difficulty: 'easy' },
  { questionText: 'Node.js is single-threaded but:', options: [{ text: 'Blocks I/O', isCorrect: false }, { text: 'Uses event loop', isCorrect: true }, { text: 'Runs multiple CPUs', isCorrect: false }, { text: 'Uses threads', isCorrect: false }], difficulty: 'medium' }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/online-exam');
    console.log('Connected to MongoDB');

    const teacher = await User.findOne({ role: 'teacher' });
    if (!teacher) {
      console.log('No teacher found. Please register a teacher first.');
      process.exit(1);
    }

    const test = await Test.create({
      title: 'MERN Stack Full Assessment',
      subject: 'Web Development',
      className: 'Computer Science',
      description: 'A comprehensive assessment covering MongoDB, Express.js, React.js, and Node.js fundamentals.',
      instructions: 'Answer all 60 questions. Each question has one correct answer. No negative marking. Time limit: 90 minutes.',
      duration: 90,
      totalMarks: 60,
      passingMarks: 36,
      attemptLimit: 1,
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      visibility: 'public',
      status: 'published',
      createdBy: teacher._id,
      settings: {
        randomizeQuestions: false,
        randomizeOptions: false,
        autoSubmit: true,
        fullscreenMode: true,
        tabSwitchDetection: true,
        showResults: true,
        showExplanations: false
      }
    });

    console.log('Test created:', test._id);

    const questionsToInsert = questions.map((q, i) => ({
      test: test._id,
      questionNumber: i + 1,
      type: 'mcq_single',
      questionText: q.questionText,
      options: q.options,
      marks: 1,
      difficulty: q.difficulty,
      order: i,
      isActive: true
    }));

    await Question.insertMany(questionsToInsert);
    console.log('60 questions inserted successfully');

    test.questionCount = 60;
    test.totalMarks = 60;
    await test.save();

    console.log('Test updated with question count and total marks');
    console.log('Test ID:', test._id);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

seed();
