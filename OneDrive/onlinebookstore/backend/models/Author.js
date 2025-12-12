const mongoose = require('mongoose');

const authorSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters']
  },
  biography: {
    type: String,
    trim: true,
    maxlength: [2000, 'Biography cannot exceed 2000 characters']
  },
  photo: {
    type: String, // URL to author photo
    default: null
  },
  nationality: {
    type: String,
    trim: true
  },
  dateOfBirth: {
    type: Date
  },
  dateOfDeath: {
    type: Date
  },
  website: {
    type: String,
    trim: true,
    match: [/^https?:\/\/.+/, 'Please enter a valid URL']
  },
  socialMedia: {
    twitter: { type: String, trim: true },
    facebook: { type: String, trim: true },
    instagram: { type: String, trim: true },
    linkedin: { type: String, trim: true }
  },
  awards: [{
    name: { type: String, required: true, trim: true },
    year: { type: Number },
    description: { type: String, trim: true }
  }],
  genres: [{ 
    type: String, 
    trim: true 
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
    trim: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for full name
authorSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for books count
authorSchema.virtual('booksCount', {
  ref: 'Book',
  localField: '_id',
  foreignField: 'author',
  count: true
});

// Virtual for age (if alive)
authorSchema.virtual('age').get(function() {
  if (!this.dateOfBirth) return null;
  const endDate = this.dateOfDeath || new Date();
  const age = endDate.getFullYear() - this.dateOfBirth.getFullYear();
  const monthDiff = endDate.getMonth() - this.dateOfBirth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && endDate.getDate() < this.dateOfBirth.getDate())) {
    return age - 1;
  }
  return age;
});

// Pre-save middleware to generate slug
authorSchema.pre('save', function(next) {
  if (this.isModified('firstName') || this.isModified('lastName')) {
    this.slug = `${this.firstName}-${this.lastName}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
  }
  next();
});

// Static method to find by full name
authorSchema.statics.findByFullName = function(firstName, lastName) {
  return this.findOne({ 
    firstName: new RegExp(firstName, 'i'), 
    lastName: new RegExp(lastName, 'i'),
    isActive: true 
  });
};

// Static method to search authors
authorSchema.statics.searchAuthors = function(query) {
  return this.find({
    $or: [
      { firstName: new RegExp(query, 'i') },
      { lastName: new RegExp(query, 'i') },
      { biography: new RegExp(query, 'i') }
    ],
    isActive: true
  });
};

// Indexes
authorSchema.index({ firstName: 1, lastName: 1 });
authorSchema.index({ slug: 1 });
authorSchema.index({ genres: 1 });

module.exports = mongoose.model('Author', authorSchema);
