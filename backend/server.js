const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/dashboard',       require('./routes/dashboard'));
app.use('/api/costs',           require('./routes/costs'));
app.use('/api/budgets',         require('./routes/budgets'));
app.use('/api/recommendations', require('./routes/recommendations'));
app.use('/api/anomalies',       require('./routes/anomalies'));
app.use('/api/waste',           require('./routes/waste'));
app.use('/api/allocation',      require('./routes/allocation'));
app.use('/api/settings',        require('./routes/settings'));
app.use('/api/chat',            require('./routes/chat'));

const PORT = 3001;
app.listen(PORT, () => console.log(`FinOps API running on http://localhost:${PORT}`));
