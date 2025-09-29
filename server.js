// consts
const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.json());

// data sim func
const simulateAPICall = (callback) => {
  setTimeout(() => {
    callback(null, { id: 123, name: 'John Doe' });
  }, 1000);
};

// wrapper for promise for api
const simulateAPICallPromise = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ id: 123, name: 'John Doe' });
    }, 1000);
  });
};

// async/await
const simulateAPICallAsync = async () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ id: 123, name: 'John Doe' });
    }, 1000);
  });
};

// func to sim delay
const simulateDelay = (ms) => {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};

// chain operations
const chainOperations = async () => {
  try {
    console.log('Starting login...');
    await simulateDelay(1000);
    console.log('Login successful!');
    
    console.log('Fetching data...');
    await simulateDelay(1000);
    console.log('Data fetched successfully!');
    
    console.log('Rendering content...');
    await simulateDelay(1000);
    console.log('Content rendered successfully!');
    
    return { 
      status: 'success', 
      message: 'All operations completed successfully',
      steps: ['login', 'fetch data', 'render']
    };
  } catch (error) {
    throw new Error(`Chain operation failed: ${error.message}`);
  }
};

// sample file for reading
const createSampleFile = async () => {
  try {
    await fs.writeFile(
      path.join(__dirname, 'sample.txt'), 
      'Something something text.\ntesting testing testing.\nthis is to make sure file reading didnt explode'
    );
  } catch (error) {
    console.log('Sample file exists or theres an error creating it:', error.message);
  }
};

// endpoints start here

// callback
app.get('/callback', (req, res) => {
  simulateAPICall((error, data) => {
    if (error) {
      return res.status(500).json({ 
        error: 'Callback operation failed', 
        message: error.message 
      });
    }
    res.json({ 
      method: 'callback', 
      data: data,
      message: 'Data retrieved using callback pattern'
    });
  });
});

// for the promise point
app.get('/promise', (req, res) => {
  simulateAPICallPromise()
    .then(data => {
      res.json({ 
        method: 'promise', 
        data: data,
        message: 'Data retrieved using Promise'
      });
    })
    .catch(error => {
      res.status(500).json({ 
        error: 'Promise operation failed', 
        message: error.message 
      });
    });
});

// point for asynchro
app.get('/async', async (req, res) => {
  try {
    const data = await simulateAPICallAsync();
    res.json({ 
      method: 'async/await', 
      data: data,
      message: 'Data retrieved using async/await'
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Async operation failed', 
      message: error.message 
    });
  }
});

// reading files point
app.get('/file', async (req, res) => {
  try {
    const data = await fs.readFile(path.join(__dirname, 'test.txt'), 'utf8');
    res.json({ 
      method: 'file read', 
      data: data,
      message: 'File read successfully using fs.promises'
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'File operation failed', 
      message: error.message 
    });
  }
});

// chain op endpoint
app.get('/chain', async (req, res) => {
  try {
    const result = await chainOperations();
    res.json({ 
      method: 'chained operations', 
      result: result,
      message: 'All chained operations completed'
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Chain operation has failed', 
      message: error.message 
    });
  }
});


app.get('/', (req, res) => {
  res.json({ 
    message: 'Express Server is running',
    endpoints: [
      '/callback - Callback pattern',
      '/promise - Promise pattern', 
      '/async - Async/await pattern',
      '/file - File reading',
      '/chain - Chained operations'
    ]
  });
});

// int server error handling
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ 
    error: 'Internal server error',
    message: error.message 
  });
});

// handles 404
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Endpoint not found',
    availableEndpoints: ['/callback', '/promise', '/async', '/file', '/chain']
  });
});

// now to initialize the server
const startServer = async () => {
  try {
    await createSampleFile();
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
      console.log('Available endpoints:');
      console.log('  GET /callback  - Callback pattern');
      console.log('  GET /promise   - Promise pattern');
      console.log('  GET /async     - Async/await pattern');
      console.log('  GET /file      - File reading');
      console.log('  GET /chain     - Chained operations');
      // Self note - remember add to the end of the localhost url

    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();