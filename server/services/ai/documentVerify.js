/**
 * Document Verification Simulation Service
 * Simulates document verification for uploaded bid documents:
 *   - File type validation
 *   - Size verification
 *   - Simulated content extraction (keyword matching)
 *   - Completeness checklist against tender requirements
 *
 * In production, this would integrate with OCR and NLP APIs.
 */

const REQUIRED_DOC_TYPES = ['pdf', 'doc', 'docx'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

/**
 * Verify a single document.
 */
function verifyDocument(doc) {
  const issues = [];
  let status = 'verified';

  // 1. File type check
  const ext = doc.originalName
    ? doc.originalName.split('.').pop().toLowerCase()
    : '';
  if (!REQUIRED_DOC_TYPES.includes(ext)) {
    issues.push(`Invalid file type: .${ext}. Expected: ${REQUIRED_DOC_TYPES.join(', ')}`);
    status = 'rejected';
  }

  // 2. File size check
  if (doc.size > MAX_FILE_SIZE) {
    issues.push(`File exceeds maximum size of 10MB (${(doc.size / 1024 / 1024).toFixed(2)} MB)`);
    status = 'rejected';
  }

  // 3. Filename sanity
  if (!doc.originalName || doc.originalName.length < 3) {
    issues.push('Document filename is missing or invalid');
    status = 'warning';
  }

  return {
    filename: doc.originalName || doc.filename,
    fileType: ext,
    fileSize: doc.size,
    status,
    issues,
    verifiedAt: new Date(),
  };
}

/**
 * Verify all documents for a bid against tender requirements.
 * @param {Array} documents - Bid documents
 * @param {Object} tender - Tender with requirements
 * @returns {Object} Verification report
 */
function verifyBidDocuments(documents, tender) {
  const docResults = (documents || []).map(verifyDocument);

  // Completeness checklist
  const checklist = [];
  const requirements = tender.requirements || [];

  // Check if documents were submitted
  checklist.push({
    item: 'At least one document uploaded',
    passed: documents && documents.length > 0,
  });

  checklist.push({
    item: 'All documents are valid file types',
    passed: docResults.every((d) => d.status !== 'rejected'),
  });

  checklist.push({
    item: 'All documents under size limit',
    passed: docResults.every((d) => !d.issues.some((i) => i.includes('size'))),
  });

  // Simulated requirement matching
  requirements.forEach((req) => {
    checklist.push({
      item: `Requirement addressed: ${req.substring(0, 50)}${req.length > 50 ? '...' : ''}`,
      passed: Math.random() > 0.3, // Simulated — 70% pass rate
    });
  });

  const passedCount = checklist.filter((c) => c.passed).length;
  const totalCount = checklist.length;
  const completeness = totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0;

  return {
    documents: docResults,
    checklist,
    completeness,
    overallStatus:
      completeness >= 80 ? 'approved' : completeness >= 50 ? 'needs_review' : 'incomplete',
    verifiedAt: new Date(),
  };
}

module.exports = { verifyDocument, verifyBidDocuments };
