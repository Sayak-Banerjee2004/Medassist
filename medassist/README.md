# MedAssist Backend - Medication Management System

A comprehensive backend API for managing medications, prescriptions, and healthcare data.

## Features

### 🏥 Medication Management
- **CRUD Operations**: Create, Read, Update, Delete medications
- **Advanced Search**: Full-text search with filters
- **Categorization**: Antibiotics, Pain Relief, Chronic Disease, etc.
- **Drug Interactions**: Check medication interactions
- **Storage Information**: Temperature, humidity, light requirements
- **Pricing & Availability**: Track stock levels and pricing

### 📋 Prescription Management
- **Digital Prescriptions**: Create and manage electronic prescriptions
- **Medication Lists**: Add multiple medications per prescription
- **Patient Information**: Link prescriptions to patients
- **Doctor Signatures**: Digital signature support
- **QR Code Generation**: Easy prescription sharing
- **Refill Management**: Track prescription refills

### 🔐 Security & Authentication
- **JWT Authentication**: Secure API access
- **Role-based Access**: Doctor/Patient permissions
- **Data Validation**: Input sanitization and validation

## API Endpoints

### Medications
```
GET    /api/medications              # Get all medications (with pagination)
GET    /api/medications/:id          # Get medication by ID
POST   /api/medications              # Create new medication
PUT    /api/medications/:id          # Update medication
DELETE /api/medications/:id          # Delete medication
GET    /api/medications/search/:query # Search medications
GET    /api/medications/category/:cat # Get by category
GET    /api/medications/categories    # Get all categories
POST   /api/medications/interactions # Check drug interactions
GET    /api/medications/alerts/low-stock # Low stock alerts
POST   /api/medications/:id/images # Upload medication images
```

### Prescriptions
```
GET    /api/prescriptions           # Get all prescriptions
GET    /api/prescriptions/:id       # Get prescription by ID
POST   /api/prescriptions           # Create new prescription
PUT    /api/prescriptions/:id       # Update prescription
DELETE /api/prescriptions/:id       # Delete prescription
POST   /api/prescriptions/:id/medications # Add medication
DELETE /api/prescriptions/:id/medications/:medId # Remove medication
PUT    /api/prescriptions/:id/medications/:medId # Update medication
GET    /api/prescriptions/active   # Get active prescriptions
GET    /api/prescriptions/patient/:id # Get by patient
GET    /api/prescriptions/doctor/:id  # Get by doctor
POST   /api/prescriptions/:id/sign  # Sign prescription
GET    /api/prescriptions/:id/qrcode # Generate QR code
```

## Data Models

### Medication Schema
```javascript
{
  name: String,                    // Medication name
  description: String,               // Full description
  dosage: String,                   // Dosage instructions
  frequency: String,                 // How often to take
  route: String,                     // Administration route
  category: String,                  // Drug category
  sideEffects: [String],            // Side effects list
  contraindications: [String],     // Contraindications
  interactions: [{                 // Drug interactions
    medication: String,
    severity: String,
    description: String
  }],
  storage: {                       // Storage requirements
    temperature: String,
    humidity: String,
    light: String
  },
  manufacturer: String,              // Drug manufacturer
  genericName: String,              // Generic name
  brandNames: [String],            // Brand names
  activeIngredients: [{             // Active ingredients
    name: String,
    strength: String,
    unit: String
  }],
  form: String,                     // Dosage form
  strength: {                      // Medication strength
    value: Number,
    unit: String
  },
  price: Number,                    // Price
  prescriptionRequired: Boolean,       // Prescription needed
  ageRestrictions: {               // Age restrictions
    minAge: Number,
    maxAge: Number,
    pediatric: Boolean,
    geriatric: Boolean
  },
  pregnancyCategory: String,          // Pregnancy safety
  controlledSubstance: Boolean,       // Is controlled substance
  schedule: String,                 // Drug schedule
  availability: String,              // Stock status
  tags: [String],                 // Search tags
  images: [String],                // Medication images
  isActive: Boolean,               // Active status
  createdBy: ObjectId               // Creator
}
```

### Prescription Schema
```javascript
{
  patient: ObjectId,                // Patient reference
  doctor: ObjectId,                 // Doctor reference
  medications: [{                  // Medication list
    medication: ObjectId,
    dosage: String,
    frequency: String,
    duration: String,
    instructions: String,
    quantity: Number,
    refills: Number,
    startDate: Date,
    endDate: Date,
    isActive: Boolean
  }],
  diagnosis: String,                // Medical diagnosis
  notes: String,                    // Additional notes
  status: String,                   // Prescription status
  priority: String,                  // Priority level
  pharmacy: {                       // Pharmacy info
    name: String,
    address: String,
    phone: String,
    fax: String,
    email: String
  },
  allergies: [{                    // Patient allergies
    allergen: String,
    reaction: String,
    severity: String
  }],
  vitalSigns: {                    // Vital signs
    bloodPressure: String,
    heartRate: Number,
    temperature: Number,
    weight: Number,
    height: Number
  },
  symptoms: [String],               // Symptoms
  followUpDate: Date,              // Follow-up date
  emergencyContact: {               // Emergency contact
    name: String,
    relationship: String,
    phone: String
  },
  insurance: {                      // Insurance info
    provider: String,
    policyNumber: String,
    groupNumber: String
  },
  digitalSignature: {               // Digital signatures
    doctorSignature: String,
    patientSignature: String,
    signedAt: Date
  },
  qrCode: String,                  // QR code data
  isActive: Boolean                 // Active status
}
```

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd medassist-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start the server**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## Environment Variables

```bash
MONGO_URI=mongodb://localhost:27017/medassist
PORT=5000
JWT_SECRET=your-secret-key
```

## Features

### 🔍 Advanced Search
- Full-text search across medication names, descriptions, and brands
- Filter by category, prescription requirement, price, availability
- Pagination support for large datasets

### 💊 Drug Interaction Checker
- Check interactions between multiple medications
- Severity levels (mild, moderate, severe)
- Detailed interaction descriptions

### 📱 Mobile Ready
- RESTful API design
- JSON responses
- Error handling and validation

### 🔒 Security Features
- JWT-based authentication
- Role-based access control
- Input validation and sanitization
- CORS enabled for frontend integration

## Usage Examples

### Create Medication
```javascript
POST /api/medications
Authorization: Bearer <token>

{
  "name": "Amoxicillin",
  "description": "Antibiotic for bacterial infections",
  "dosage": "500mg",
  "frequency": "three-times-daily",
  "route": "oral",
  "category": "antibiotics",
  "price": 15.99,
  "prescriptionRequired": true
}
```

### Search Medications
```javascript
GET /api/medications?search=amoxicillin&category=antibiotics&limit=10

Response:
{
  "medications": [...],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalMedications": 48,
    "itemsPerPage": 10
  }
}
```

### Create Prescription
```javascript
POST /api/prescriptions
Authorization: Bearer <token>

{
  "patient": "patient_id",
  "diagnosis": "Bacterial infection",
  "medications": [
    {
      "medication": "medication_id",
      "dosage": "500mg",
      "frequency": "three-times-daily",
      "duration": "7 days",
      "instructions": "Take with food",
      "quantity": 21
    }
  ],
  "priority": "medium"
}
```

## Technologies Used

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **QRCode** - QR code generation
- **Multer** - File upload handling

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the ISC License.
