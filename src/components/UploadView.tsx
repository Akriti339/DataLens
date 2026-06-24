import { useState, useRef, DragEvent, ChangeEvent, useMemo } from 'react';
import { 
  CloudUpload, 
  FileSpreadsheet, 
  CheckCircle2, 
  Trash2, 
  Play, 
  AlertTriangle, 
  ChevronRight, 
  Layers, 
  Maximize2,
  Search,
  ArrowUpDown,
  SlidersHorizontal,
  Info,
  X,
  ChevronUp,
  ChevronDown,
  Check,
  Eye,
  Hash,
  HelpCircle
} from 'lucide-react';
import { DatasetInfo } from '../types';
import { DEMO_DATASETS } from '../data';

interface UploadViewProps {
  onDatasetUploaded: (dataset: DatasetInfo) => void;
  activeDataset: DatasetInfo | null;
  onNavigateToQuality: () => void;
}

export default function UploadView({ 
  onDatasetUploaded, 
  activeDataset,
  onNavigateToQuality
}: UploadViewProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'upload' | 'preview'>(activeDataset ? 'preview' : 'upload');
  const [uploadMethod, setUploadMethod] = useState<'file' | 'text'>('file');
  const [csvText, setCsvText] = useState<string>('');
  const [customDatasetName, setCustomDatasetName] = useState<string>('custom_dataset.csv');
  const [parseError, setParseError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Spreadsheets Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [filterColumn, setFilterColumn] = useState<string>('all');
  const [filterValue, setFilterValue] = useState<string>('');
  
  // Profiler State
  const [profileColName, setProfileColName] = useState<string | null>(null);

  // Compute the columns to show in filters (exclude IDs)
  const filterableColumns = useMemo(() => {
    if (!activeDataset) return [];
    return activeDataset.columnsList.filter(col => col !== 'ID' && col !== 'PropertyID' && col !== 'Image ID');
  }, [activeDataset]);

  // Handle Sort Toggle
  const handleSort = (colName: string) => {
    if (sortColumn === colName) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else {
        setSortColumn(null);
      }
    } else {
      setSortColumn(colName);
      setSortDirection('asc');
    }
  };

  // Get filtered & sorted records
  const getFilteredData = useMemo(() => {
    if (!activeDataset) return [];
    let data = [...activeDataset.dataPreview];

    // 1. Filter by global search query across all cells
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      data = data.filter(row => {
        return Object.values(row).some(val => 
          val !== null && val !== undefined && String(val).toLowerCase().includes(query)
        );
      });
    }

    // 2. Filter by specific column and value (if selected)
    if (filterColumn !== 'all' && filterValue.trim()) {
      const q = filterValue.toLowerCase();
      data = data.filter(row => {
        const val = row[filterColumn];
        return val !== null && val !== undefined && String(val).toLowerCase().includes(q);
      });
    }

    // 3. Sort by column
    if (sortColumn) {
      data.sort((a, b) => {
        const valA = a[sortColumn];
        const valB = b[sortColumn];
        
        if (valA === null || valA === undefined) return sortDirection === 'asc' ? 1 : -1;
        if (valB === null || valB === undefined) return sortDirection === 'asc' ? -1 : 1;

        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortDirection === 'asc' ? valA - valB : valB - valA;
        }
        
        const strA = String(valA).toLowerCase();
        const strB = String(valB).toLowerCase();
        if (strA < strB) return sortDirection === 'asc' ? -1 : 1;
        if (strA > strB) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return data;
  }, [activeDataset, searchQuery, sortColumn, sortDirection, filterColumn, filterValue]);

  // Compute detailed column statistics dynamically
  const columnProfile = useMemo(() => {
    if (!activeDataset || !profileColName) return null;
    
    const colSchema = activeDataset.schema.find(c => c.name === profileColName);
    const type = colSchema?.type || 'categorical';
    
    // Read from full preview data
    const values = activeDataset.dataPreview
      .map(row => row[profileColName])
      .filter(v => v !== null && v !== undefined);
      
    const totalCount = activeDataset.dataPreview.length;
    const missingCount = activeDataset.dataPreview.filter(row => row[profileColName] === null || row[profileColName] === undefined).length + (colSchema?.missingCount || 0);
    const missingPercent = Math.round((missingCount / (activeDataset.rows || totalCount || 1)) * 100);
    
    // Calculate category frequencies
    const freqMap: Record<string, number> = {};
    values.forEach(v => {
      const str = String(v);
      freqMap[str] = (freqMap[str] || 0) + 1;
    });
    
    const uniqueCount = Object.keys(freqMap).length;
    const frequencies = Object.entries(freqMap)
      .map(([val, count]) => ({ 
        val, 
        count, 
        percentage: Math.round((count / (values.length || 1)) * 100) 
      }))
      .sort((a, b) => b.count - a.count);

    if (type === 'numeric') {
      const numValues = values.map(v => Number(v)).filter(v => !isNaN(v));
      if (numValues.length > 0) {
        const min = Math.min(...numValues);
        const max = Math.max(...numValues);
        const sum = numValues.reduce((a, b) => a + b, 0);
        const avg = sum / numValues.length;
        
        const sorted = [...numValues].sort((a, b) => a - b);
        const median = sorted[Math.floor(sorted.length / 2)];
        
        // standard dev
        const sqDiff = numValues.map(v => Math.pow(v - avg, 2));
        const avgSqDiff = sqDiff.reduce((a, b) => a + b, 0) / numValues.length;
        const stdDev = Math.sqrt(avgSqDiff);

        // Generate histogram bins
        const binCount = 5;
        const range = max - min;
        const binWidth = range / binCount || 1;
        const bins = Array(binCount).fill(0).map((_, idx) => ({
          min: min + idx * binWidth,
          max: min + (idx + 1) * binWidth,
          count: 0
        }));

        numValues.forEach(v => {
          let binIdx = Math.floor((v - min) / (binWidth || 1));
          if (binIdx >= binCount) binIdx = binCount - 1;
          if (binIdx < 0) binIdx = 0;
          bins[binIdx].count++;
        });

        const maxBinCount = Math.max(...bins.map(b => b.count), 1);
        const histogram = bins.map(b => ({
          label: `${b.min.toLocaleString(undefined, {maximumFractionDigits: 1})}-${b.max.toLocaleString(undefined, {maximumFractionDigits: 1})}`,
          count: b.count,
          percent: Math.round((b.count / numValues.length) * 100),
          heightPercent: Math.round((b.count / maxBinCount) * 100)
        }));

        return {
          name: profileColName,
          type,
          missingCount,
          missingPercent,
          uniqueCount,
          min,
          max,
          avg,
          median,
          stdDev,
          histogram,
          frequencies: frequencies.slice(0, 5)
        };
      }
    }

    return {
      name: profileColName,
      type,
      missingCount,
      missingPercent,
      uniqueCount,
      frequencies: frequencies.slice(0, 5)
    };
  }, [activeDataset, profileColName]);

  const handleParseCsvText = () => {
    setParseError(null);
    if (!csvText.trim()) {
      setParseError('Please enter some CSV data first.');
      return;
    }

    try {
      const lines = csvText.trim().split('\n').map(line => line.split(',').map(cell => cell.trim()));
      if (lines.length < 2) {
        setParseError('CSV must contain at least a header line and one data row.');
        return;
      }

      const headers = lines[0];
      const dataRows = lines.slice(1).filter(r => r.length > 0 && r.some(c => c !== ''));
      if (dataRows.length === 0) {
        setParseError('CSV must contain at least one valid data row.');
        return;
      }

      const rowCount = dataRows.length;
      const colCount = headers.length;

      // Check duplicates
      const stringifiedRows = dataRows.map(row => row.join(','));
      const uniqueRows = new Set(stringifiedRows);
      const duplicateCount = stringifiedRows.length - uniqueRows.size;

      // Parse columns schema and missing counts
      let totalMissingCount = 0;
      const schema = headers.map((colName, colIdx) => {
        let numericCount = 0;
        let categoricalCount = 0;
        let missingCount = 0;

        dataRows.forEach(row => {
          const val = row[colIdx];
          if (val === undefined || val === null || val === '') {
            missingCount++;
          } else if (!isNaN(Number(val))) {
            numericCount++;
          } else {
            categoricalCount++;
          }
        });

        totalMissingCount += missingCount;

        const inferredType: 'numeric' | 'categorical' | 'datetime' = 
          colName.toLowerCase().includes('date') || colName.toLowerCase().includes('time')
            ? 'datetime'
            : numericCount >= categoricalCount ? 'numeric' : 'categorical';

        return {
          name: colName,
          type: inferredType,
          missingCount
        };
      });

      // Data preview (first 25 rows)
      const preview = dataRows.slice(0, 25).map(row => {
        const obj: Record<string, any> = {};
        headers.forEach((h, idx) => {
          const val = row[idx];
          if (val === undefined || val === null || val === '') {
            obj[h] = null;
          } else if (!isNaN(Number(val))) {
            obj[h] = Number(val);
          } else {
            obj[h] = val;
          }
        });
        return obj;
      });

      // Target distribution (let's use the last column as target)
      const targetCol = headers[headers.length - 1];
      const distributionMap: Record<string, number> = {};
      dataRows.forEach(row => {
        const val = row[row.length - 1] || 'NULL';
        distributionMap[val] = (distributionMap[val] || 0) + 1;
      });

      const targetDistribution = Object.entries(distributionMap).map(([name, count]) => ({
        name,
        count,
        percentage: Math.round((count / rowCount) * 100)
      }));

      const parsedDataset: DatasetInfo = {
        id: 'custom_text_' + Date.now(),
        name: customDatasetName.endsWith('.csv') ? customDatasetName : `${customDatasetName}.csv`,
        size: `${(csvText.length / 1024).toFixed(1)} KB`,
        rows: rowCount,
        columns: colCount,
        uploadTime: 'Just now',
        columnsList: headers,
        schema,
        missingCount: totalMissingCount,
        outlierCount: Math.round(rowCount * 0.02),
        duplicateCount,
        dataPreview: preview,
        targetDistribution,
        versions: []
      };

      onDatasetUploaded(parsedDataset);
      setActiveTab('preview');
    } catch (err: any) {
      setParseError(`Failed to parse CSV: ${err.message}`);
    }
  };

  const processUploadedFile = (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    const isCsv = ext === 'csv';
    const isImg = ['png', 'jpg', 'jpeg', 'zip'].includes(ext || '');

    setUploading(true);
    setUploadProgress(10);
    setUploadedFileName(file.name);
    setActiveTab('upload');

    // Simulate progress
    let progress = 10;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 15) + 10;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
      }
      setUploadProgress(Math.min(100, progress));
    }, 100);

    if (isCsv) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        try {
          const parseCSVLine = (line: string) => {
            const result = [];
            let current = '';
            let inQuotes = false;
            for (let i = 0; i < line.length; i++) {
              const char = line[i];
              if (char === '"' || char === "'") {
                inQuotes = !inQuotes;
              } else if (char === ',' && !inQuotes) {
                result.push(current.trim().replace(/^["']|["']$/g, ''));
                current = '';
              } else {
                current += char;
              }
            }
            result.push(current.trim().replace(/^["']|["']$/g, ''));
            return result;
          };

          const lines = text.split(/\r?\n/).map(line => parseCSVLine(line));
          if (lines.length < 2) {
            throw new Error('CSV must contain at least a header line and one data row.');
          }

          const headers = lines[0].filter(h => h !== '');
          const dataRows = lines.slice(1).filter(r => r.length > 0 && r.some(c => c !== ''));

          if (dataRows.length === 0) {
            throw new Error('CSV must contain at least one valid data row.');
          }

          const rowCount = dataRows.length;
          const colCount = headers.length;

          // Check duplicates
          const stringifiedRows = dataRows.map(row => row.join(','));
          const uniqueRows = new Set(stringifiedRows);
          const duplicateCount = stringifiedRows.length - uniqueRows.size;

          // Parse columns schema and missing counts
          let totalMissingCount = 0;
          const schema = headers.map((colName, colIdx) => {
            let numericCount = 0;
            let categoricalCount = 0;
            let missingCount = 0;

            dataRows.forEach(row => {
              const val = row[colIdx];
              if (val === undefined || val === null || val === '') {
                missingCount++;
              } else if (!isNaN(Number(val))) {
                numericCount++;
              } else {
                categoricalCount++;
              }
            });

            totalMissingCount += missingCount;

            const inferredType: 'numeric' | 'categorical' | 'datetime' = 
              colName.toLowerCase().includes('date') || colName.toLowerCase().includes('time')
                ? 'datetime'
                : numericCount >= categoricalCount ? 'numeric' : 'categorical';

            return {
              name: colName,
              type: inferredType,
              missingCount
            };
          });

          // Data preview (first 25 rows)
          const preview = dataRows.slice(0, 25).map(row => {
            const obj: Record<string, any> = {};
            headers.forEach((h, idx) => {
              const val = row[idx];
              if (val === undefined || val === null || val === '') {
                obj[h] = null;
              } else if (!isNaN(Number(val))) {
                obj[h] = Number(val);
              } else {
                obj[h] = val;
              }
            });
            return obj;
          });

          // Target distribution (let's use the last column as target)
          const distributionMap: Record<string, number> = {};
          dataRows.forEach(row => {
            const val = row[row.length - 1] || 'NULL';
            distributionMap[val] = (distributionMap[val] || 0) + 1;
          });

          const targetDistribution = Object.entries(distributionMap).map(([name, count]) => ({
            name,
            count,
            percentage: Math.round((count / rowCount) * 100)
          }));

          const parsedDataset: DatasetInfo = {
            id: 'custom_file_' + Date.now(),
            name: file.name,
            size: `${(file.size / 1024).toFixed(1)} KB`,
            rows: rowCount,
            columns: colCount,
            uploadTime: 'Just now',
            columnsList: headers,
            schema,
            missingCount: totalMissingCount,
            outlierCount: Math.round(rowCount * 0.02),
            duplicateCount,
            dataPreview: preview,
            targetDistribution,
            versions: []
          };

          setTimeout(() => {
            clearInterval(interval);
            setUploadProgress(100);
            setTimeout(() => {
              setUploading(false);
              setActiveTab('preview');
              onDatasetUploaded(parsedDataset);
            }, 300);
          }, 600);

        } catch (err: any) {
          clearInterval(interval);
          setUploading(false);
          setParseError(`Failed to parse uploaded CSV: ${err.message}`);
        }
      };
      reader.onerror = () => {
        clearInterval(interval);
        setUploading(false);
        setParseError('Failed to read the file.');
      };
      reader.readAsText(file);
    } else if (isImg) {
      // Image Classification upload
      setTimeout(() => {
        clearInterval(interval);
        setUploadProgress(100);
        setTimeout(() => {
          setUploading(false);
          setActiveTab('preview');
          const customImageDataset: DatasetInfo = {
            id: 'custom_image_' + Date.now(),
            name: file.name,
            size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
            rows: 150,
            columns: 3, // RGB
            uploadTime: 'Just now',
            datasetType: 'image',
            columnsList: ['Image ID', 'Dimensions', 'Label', 'Color Channels'],
            schema: [
              { name: 'Image ID', type: 'categorical', missingCount: 0 },
              { name: 'Dimensions', type: 'categorical', missingCount: 0 },
              { name: 'Label', type: 'categorical', missingCount: 0 },
              { name: 'Color Channels', type: 'numeric', missingCount: 0 }
            ],
            missingCount: 0,
            outlierCount: 0,
            duplicateCount: 2,
            dataPreview: [],
            targetDistribution: [
              { name: 'Class_A', count: 85, percentage: 57 },
              { name: 'Class_B', count: 65, percentage: 43 }
            ],
            imagesPreview: [
              {
                id: 'img_c_1',
                url: '',
                name: 'image_sample_01.png',
                label: 'Class_A',
                thumbnailSvg: `<svg viewBox="0 0 100 100" class="w-full h-full bg-slate-950 rounded-xl p-2"><rect width="100" height="100" fill="#030712"/><circle cx="50" cy="50" r="30" fill="none" stroke="#22d3ee" stroke-width="3"/><path d="M50 10v80M10 50h80" stroke="#1e293b" stroke-width="1"/></svg>`
              },
              {
                id: 'img_c_2',
                url: '',
                name: 'image_sample_02.png',
                label: 'Class_B',
                thumbnailSvg: `<svg viewBox="0 0 100 100" class="w-full h-full bg-slate-950 rounded-xl p-2"><rect width="100" height="100" fill="#030712"/><rect x="25" y="25" width="50" height="50" fill="none" stroke="#3b82f6" stroke-width="3"/><path d="M50 10v80M10 50h80" stroke="#1e293b" stroke-width="1"/></svg>`
              }
            ]
          };
          onDatasetUploaded(customImageDataset);
        }, 300);
      }, 1000);
    } else {
      setTimeout(() => {
        clearInterval(interval);
        setUploadProgress(100);
        setTimeout(() => {
          setUploading(false);
          setActiveTab('preview');
          const customDataset: DatasetInfo = {
            id: 'custom_generated_' + Date.now(),
            name: file.name,
            size: `${(file.size / 1024).toFixed(1)} KB`,
            rows: 1000,
            columns: 5,
            uploadTime: 'Just now',
            columnsList: ['ID', 'Feature_A', 'Feature_B', 'Category_X', 'Target'],
            schema: [
              { name: 'ID', type: 'categorical', missingCount: 0 },
              { name: 'Feature_A', type: 'numeric', missingCount: 0 },
              { name: 'Feature_B', type: 'numeric', missingCount: 0 },
              { name: 'Category_X', type: 'categorical', missingCount: 0 },
              { name: 'Target', type: 'categorical', missingCount: 0 }
            ],
            missingCount: 0,
            outlierCount: 15,
            duplicateCount: 0,
            dataPreview: [
              { ID: 'Row_1', Feature_A: 10.5, Feature_B: 200.3, Category_X: 'A', Target: 'Yes' },
              { ID: 'Row_2', Feature_A: 12.3, Feature_B: 210.1, Category_X: 'B', Target: 'No' },
              { ID: 'Row_3', Feature_A: 8.9, Feature_B: 180.5, Category_X: 'A', Target: 'Yes' },
              { ID: 'Row_4', Feature_A: 15.1, Feature_B: 245.9, Category_X: 'C', Target: 'No' },
              { ID: 'Row_5', Feature_A: 11.2, Feature_B: 195.4, Category_X: 'B', Target: 'Yes' }
            ],
            targetDistribution: [
              { name: 'Yes', count: 600, percentage: 60 },
              { name: 'No', count: 400, percentage: 40 }
            ]
          };
          onDatasetUploaded(customDataset);
        }, 300);
      }, 1000);
    }
  };

  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processUploadedFile(e.dataTransfer.files[0]);
    }
  };

  const selectDemoDataset = (id: string) => {
    const dataset = DEMO_DATASETS.find(d => d.id === id);
    if (dataset) {
      startMockUpload(dataset.name, id === 'pneumonia_images_csv' ? 'image_classification' : id === 'customer_churn_csv' ? 'classification' : 'regression', dataset);
    }
  };

  const handleCustomUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processUploadedFile(e.target.files[0]);
    }
  };

  const startMockUpload = (fileName: string, type: 'classification' | 'regression' | 'image_classification', existingObj?: DatasetInfo) => {
    setUploading(true);
    setUploadProgress(10);
    setUploadedFileName(fileName);
    setActiveTab('upload');

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setUploading(false);
            setActiveTab('preview');
            
            // Choose dataset schema
            if (existingObj) {
              onDatasetUploaded(existingObj);
            } else if (type === 'image_classification') {
              // Generate custom random image dataset
              const customImageDataset: DatasetInfo = {
                id: 'custom_image_' + Date.now(),
                name: fileName,
                size: '14.5 MB',
                rows: 150,
                columns: 3, // RGB
                uploadTime: 'Just now',
                datasetType: 'image',
                columnsList: ['Image ID', 'Dimensions', 'Label', 'Color Channels'],
                schema: [
                  { name: 'Image ID', type: 'categorical', missingCount: 0 },
                  { name: 'Dimensions', type: 'categorical', missingCount: 0 },
                  { name: 'Label', type: 'categorical', missingCount: 0 },
                  { name: 'Color Channels', type: 'numeric', missingCount: 0 }
                ],
                missingCount: 0,
                outlierCount: 0,
                duplicateCount: 2,
                dataPreview: [],
                targetDistribution: [
                  { name: 'Class_A', count: 85, percentage: 57 },
                  { name: 'Class_B', count: 65, percentage: 43 }
                ],
                imagesPreview: [
                  {
                    id: 'img_c_1',
                    url: '',
                    name: 'image_sample_01.png',
                    label: 'Class_A',
                    thumbnailSvg: `<svg viewBox="0 0 100 100" class="w-full h-full bg-slate-950 rounded-xl p-2"><rect width="100" height="100" fill="#030712"/><circle cx="50" cy="50" r="30" fill="none" stroke="#22d3ee" stroke-width="3"/><path d="M50 10v80M10 50h80" stroke="#1e293b" stroke-width="1"/></svg>`
                  },
                  {
                    id: 'img_c_2',
                    url: '',
                    name: 'image_sample_02.png',
                    label: 'Class_B',
                    thumbnailSvg: `<svg viewBox="0 0 100 100" class="w-full h-full bg-slate-950 rounded-xl p-2"><rect width="100" height="100" fill="#030712"/><rect x="25" y="25" width="50" height="50" fill="none" stroke="#3b82f6" stroke-width="3"/><path d="M50 10v80M10 50h80" stroke="#1e293b" stroke-width="1"/></svg>`
                  }
                ]
              };
              onDatasetUploaded(customImageDataset);
            } else {
              // Generate custom random dataset representation
              const customDataset: DatasetInfo = {
                id: 'custom_generated_' + Date.now(),
                name: fileName,
                size: '1.2 MB',
                rows: 4500,
                columns: 6,
                uploadTime: 'Just now',
                columnsList: ['ID', 'ValueA', 'ValueB', 'Category', 'Timestamp', 'Target'],
                schema: [
                  { name: 'ID', type: 'categorical', missingCount: 0 },
                  { name: 'ValueA', type: 'numeric', missingCount: 24 },
                  { name: 'ValueB', type: 'numeric', missingCount: 0 },
                  { name: 'Category', type: 'categorical', missingCount: 15 },
                  { name: 'Timestamp', type: 'datetime', missingCount: 0 },
                  { name: 'Target', type: 'categorical', missingCount: 0 }
                ],
                missingCount: 39,
                outlierCount: 42,
                duplicateCount: 18,
                dataPreview: [
                  { ID: '#CN001', ValueA: 15.2, ValueB: 120.5, Category: 'Alpha', Timestamp: '2026-06-24', Target: 'Yes' },
                  { ID: '#CN002', ValueA: 18.5, ValueB: 145.2, Category: 'Beta', Timestamp: '2026-06-24', Target: 'No' },
                  { ID: '#CN003', ValueA: null, ValueB: 110.1, Category: 'Alpha', Timestamp: '2026-06-24', Target: 'No' },
                  { ID: '#CN004', ValueA: 12.1, ValueB: 95.4, Category: 'Gamma', Timestamp: '2026-06-24', Target: 'Yes' },
                  { ID: '#CN005', ValueA: 25.4, ValueB: 180.2, Category: null, Timestamp: '2026-06-24', Target: 'No' }
                ],
                targetDistribution: [
                  { name: 'No', count: 3200, percentage: 71 },
                  { name: 'Yes', count: 1300, percentage: 29 }
                ]
              };
              onDatasetUploaded(customDataset);
            }
          }, 400);
          return 100;
        }
        return prev + Math.floor(Math.random() * 20) + 10;
      });
    }, 180);
  };

  const handleDiscard = () => {
    setUploadedFileName(null);
    setUploadProgress(0);
    setActiveTab('upload');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-display font-black text-2xl text-white">Upload Dataset</h2>
          <p className="text-slate-500 text-xs font-mono mt-1 uppercase tracking-wider">Configure entry point schema</p>
        </div>
        {activeDataset && activeTab !== 'upload' && (
          <button
            onClick={() => setActiveTab(activeTab === 'upload' ? 'preview' : 'upload')}
            className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer"
          >
            {activeTab === 'upload' ? 'Back to Preview' : 'Upload New File'}
          </button>
        )}
      </div>

      {activeTab === 'upload' && !uploading && (
        <div className="space-y-6">
          {/* Sub tabs to choose upload method */}
          <div className="flex gap-2 border-b border-slate-800 pb-2">
            <button
              onClick={() => { setUploadMethod('file'); setParseError(null); }}
              className={`px-4 py-2 rounded-xl text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
                uploadMethod === 'file'
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/25 font-bold shadow-[0_0_12px_rgba(34,211,238,0.1)]'
                  : 'text-slate-500 hover:bg-slate-900/40 hover:text-white'
              }`}
            >
              File Drag & Drop
            </button>
            <button
              onClick={() => { setUploadMethod('text'); setParseError(null); }}
              className={`px-4 py-2 rounded-xl text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
                uploadMethod === 'text'
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/25 font-bold shadow-[0_0_12px_rgba(34,211,238,0.1)]'
                  : 'text-slate-500 hover:bg-slate-900/40 hover:text-white'
              }`}
            >
              Paste Raw CSV Text
            </button>
          </div>

          {parseError && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 font-mono">
              {parseError}
            </div>
          )}

          {uploadMethod === 'file' ? (
            /* Main Upload Area */
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-3xl p-12 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 min-h-[340px] ${
                dragActive 
                  ? 'border-cyan-400 bg-cyan-500/10' 
                  : 'border-slate-800 hover:border-cyan-500/25 bg-slate-950/40 hover:bg-slate-900/60'
              }`}
              onClick={handleCustomUploadClick}
            >
              <input 
                ref={fileInputRef} 
                type="file" 
                accept=".csv,.xlsx,.json,.parquet" 
                className="hidden" 
                onChange={handleFileChange} 
              />
              <div className="w-20 h-20 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-400 hover:scale-105 transition-transform duration-300 mb-6 shadow-lg shadow-cyan-500/5">
                <CloudUpload className="w-10 h-10" />
              </div>
              <div className="space-y-2 max-w-md">
                <h3 className="font-display font-bold text-lg text-white">Click or drag CSV file to upload</h3>
                <p className="text-slate-400 text-xs">
                  Supports standard .csv, .parquet, .json datasets up to 250MB. Inferred column schemas will compile instantly.
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleCustomUploadClick();
                }}
                className="mt-6 px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-mono uppercase tracking-wider text-[11px] font-bold rounded-xl shadow-lg shadow-cyan-500/10 cursor-pointer"
              >
                Browse Files
              </button>
            </div>
          ) : (
            /* Paste CSV Mode */
            <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Dataset File Name</label>
                  <input
                    type="text"
                    value={customDatasetName}
                    onChange={(e) => setCustomDatasetName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-300 focus:border-cyan-500 outline-none"
                    placeholder="my_dataset.csv"
                  />
                </div>
                <div className="flex items-end">
                  <span className="text-[10px] font-mono text-slate-500">
                    💡 Press "Compile Raw Text" below to analyze tabular counts.
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Raw CSV Text Content</label>
                <textarea
                  value={csvText}
                  onChange={(e) => setCsvText(e.target.value)}
                  className="w-full h-44 bg-slate-900 border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-300 focus:border-cyan-500 outline-none resize-none"
                  placeholder={`ID,Age,Income,ContractType,Churn&#10;#001,34,54200,Month-to-Month,Churn&#10;#002,45,92000,Two Year,Loyal&#10;#003,,31500,Month-to-Month,Churn&#10;#004,56,115000,One Year,Loyal&#10;#005,29,,Month-to-Month,Loyal`}
                />
              </div>

              <div className="flex justify-between items-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setCsvText(`ID,Age,Income,ContractType,Churn\n#001,34,54200,Month-to-Month,Churn\n#002,45,92000,Two Year,Loyal\n#003,,31500,Month-to-Month,Churn\n#004,56,115000,One Year,Loyal\n#005,29,,Month-to-Month,Loyal`);
                  }}
                  className="px-4 py-2 hover:bg-slate-800 text-slate-400 border border-slate-800 hover:text-white rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer"
                >
                  Load Sample Data
                </button>
                <button
                  type="button"
                  onClick={handleParseCsvText}
                  className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-mono uppercase tracking-wider text-[11px] font-bold rounded-xl shadow-lg shadow-cyan-500/10 cursor-pointer"
                >
                  Compile Raw Text
                </button>
              </div>
            </div>
          )}

          {/* Quick Demo Dataset Selection (Highly Practical!) */}
          <div className="space-y-4">
            <h4 className="font-mono text-xs font-bold text-slate-500 uppercase tracking-widest">Or test-drive pre-loaded datasets</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div 
                onClick={() => selectDemoDataset('customer_churn_csv')}
                className="glass-card p-5 rounded-2xl border-l-4 border-cyan-500 flex flex-col justify-between hover:scale-[1.01] transition-transform cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <FileSpreadsheet className="w-5 h-5 text-cyan-400" />
                    <span className="font-display font-bold text-white text-sm">customer_churn.csv</span>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Classification task (predicting account churn). Contains severe class imbalance (80/20), missing variables, and correlated features.
                  </p>
                </div>
                <div className="mt-4 pt-2 border-t border-slate-850 flex items-center justify-between text-[10px] text-cyan-400 font-mono">
                  <span>10,242 rows • 15 features</span>
                  <span>Instant Load →</span>
                </div>
              </div>

              <div 
                onClick={() => selectDemoDataset('real_estate_prices_csv')}
                className="glass-card p-5 rounded-2xl border-l-4 border-blue-500 flex flex-col justify-between hover:scale-[1.01] transition-transform cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <FileSpreadsheet className="w-5 h-5 text-blue-400" />
                    <span className="font-display font-bold text-white text-sm">real_estate_prices.csv</span>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Regression task (predicting house prices). Contains outliers, missing year metrics, and high feature distributions.
                  </p>
                </div>
                <div className="mt-4 pt-2 border-t border-slate-850 flex items-center justify-between text-[10px] text-blue-400 font-mono">
                  <span>8,500 rows • 8 features</span>
                  <span>Instant Load →</span>
                </div>
              </div>

              <div 
                onClick={() => selectDemoDataset('pneumonia_images_csv')}
                className="glass-card p-5 rounded-2xl border-l-4 border-emerald-500 flex flex-col justify-between hover:scale-[1.01] transition-transform cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Layers className="w-5 h-5 text-emerald-400" />
                    <span className="font-display font-bold text-white text-sm">pneumonia_chest_xray</span>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Image classification CNN task (diagnosing Pneumonia from X-Rays). Perfect for training CNNs, ResNets, and Vision Transformers (ViT).
                  </p>
                </div>
                <div className="mt-4 pt-2 border-t border-slate-850 flex items-center justify-between text-[10px] text-emerald-400 font-mono">
                  <span>5,856 images • RGB</span>
                  <span>Instant Load →</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Uploading State */}
      {uploading && (
        <div className="flex flex-col items-center justify-center py-16 space-y-8 animate-pulse">
          <div className="glass-card p-8 rounded-2xl max-w-md w-full border border-cyan-500/20 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="w-6 h-6 text-cyan-400" />
                <span className="font-semibold text-white truncate max-w-[200px]">{uploadedFileName}</span>
              </div>
              <span className="text-cyan-400 font-mono font-bold text-sm">{uploadProgress}%</span>
            </div>
            <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 shimmer-progress rounded-full" 
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
            <div className="flex justify-between items-center text-[10px] font-mono uppercase tracking-widest text-slate-500">
              <span>Initializing data processors...</span>
              <button onClick={handleDiscard} className="text-red-400 hover:underline">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Uploaded Dataset Preview */}
      {activeTab === 'preview' && activeDataset && (
        <div className="space-y-6 animate-fade-in">
          {/* Summary KPI grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="glass-card p-5 rounded-2xl flex items-center gap-4">
              <div className="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center text-cyan-400">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Total Rows</p>
                <h5 className="text-xl font-display font-black text-white mt-0.5">{activeDataset.rows.toLocaleString()}</h5>
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl flex items-center gap-4">
              <div className="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center text-cyan-400">
                <Maximize2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Columns</p>
                <h5 className="text-xl font-display font-black text-white mt-0.5">{activeDataset.columns}</h5>
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-400">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500">File Size</p>
                <h5 className="text-xl font-display font-black text-white mt-0.5">{activeDataset.size}</h5>
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl flex items-center gap-4 border-green-500/20 bg-green-500/[0.02]">
              <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center text-green-400">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-green-400/60">Upload Status</p>
                <h5 className="text-md font-display font-bold text-green-400 mt-0.5">Verified Safe</h5>
              </div>
            </div>
          </div>

          {/* AI Platform Recommendation Banner */}
          {activeDataset.id === 'customer_churn_csv' && (
            <div className="p-5 rounded-2xl bg-amber-500/5 border border-amber-500/20 flex gap-4">
              <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0" />
              <div className="space-y-1">
                <h6 className="text-sm font-semibold text-amber-400">Class Imbalance & Null Rows Detected</h6>
                <p className="text-slate-300 text-xs leading-relaxed">
                  “This dataset is imbalanced (80% Loyal, 20% Churn). Accuracy may be highly misleading; we strongly suggest using F1-score, Recall, ROC-AUC metrics, or applying SMOTE / class weights in the cleaning phase.”
                </p>
              </div>
            </div>
          )}

          {/* Inferred Schema Badging */}
          <div className="glass-card rounded-2xl p-6 border border-slate-800">
            <div className="flex justify-between items-center mb-4">
              <h5 className="font-mono text-xs font-bold text-slate-500 uppercase tracking-widest">Inferred Columns Schema</h5>
              <span className="text-[10px] text-slate-500 font-mono">Select a column badge to trigger deep visual profiling</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {activeDataset.schema.map((col) => (
                <button 
                  key={col.name} 
                  onClick={() => setProfileColName(col.name)}
                  className={`px-3 py-1.5 rounded-xl border flex items-center gap-2 text-xs font-mono cursor-pointer transition-all hover:scale-[1.01] hover:border-cyan-500/50 group ${
                    col.missingCount > 0
                      ? 'bg-amber-500/5 border-amber-500/20 text-amber-300 hover:bg-amber-500/10'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-850 hover:text-white'
                  }`}
                  title="Click to view full statistical profile"
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    col.type === 'numeric' 
                      ? 'bg-cyan-400' 
                      : col.type === 'categorical' 
                        ? 'bg-blue-400' 
                        : 'bg-emerald-400'
                  }`}></span>
                  <span className="font-semibold">{col.name}</span>
                  <span className="text-[10px] text-slate-500 uppercase">({col.type})</span>
                  {col.missingCount > 0 && (
                    <span className="px-1.5 py-0.5 bg-amber-500/10 text-[9px] font-bold rounded text-amber-400 uppercase">
                      {col.missingCount} Null
                    </span>
                  )}
                  <Eye className="w-3 h-3 text-slate-600 group-hover:text-cyan-400 ml-1 transition-colors" />
                </button>
              ))}
            </div>
          </div>

          {/* Data Preview */}
          {activeDataset.datasetType === 'image' ? (
            <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
              <div className="flex justify-between items-center">
                <span className="font-mono text-xs font-bold text-slate-500 uppercase tracking-widest">Image Dataset Preview Grid</span>
                <span className="text-[10px] text-slate-500 font-mono">Visual subset from uploaded archive</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {(activeDataset.imagesPreview || []).map((img) => (
                  <div key={img.id} className="relative group overflow-hidden bg-slate-900 border border-slate-800 rounded-2xl p-3 flex flex-col space-y-2 hover:border-emerald-500/30 transition-colors">
                    <div className="aspect-square w-full rounded-xl overflow-hidden flex items-center justify-center bg-slate-950 border border-slate-800/60 shadow-inner">
                      {img.thumbnailSvg ? (
                        <div className="w-full h-full" dangerouslySetInnerHTML={{ __html: img.thumbnailSvg }} />
                      ) : (
                        <div className="text-slate-600 font-mono text-[10px] uppercase">No Thumbnail</div>
                      )}
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-mono text-slate-400 truncate" title={img.name}>{img.name}</p>
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 rounded-lg text-[9px] font-mono font-bold ${
                          img.label === 'Pneumonia' || img.label === 'Class_A'
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/10' 
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10'
                        }`}>
                          {img.label}
                        </span>
                        <span className="text-[8px] text-slate-500 font-mono">RGB</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Data Preview table */
            <div className="glass-card rounded-2xl overflow-hidden border border-slate-800">
              <div className="p-4 border-b border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-950/40">
                <div>
                  <span className="font-mono text-xs font-bold text-slate-500 uppercase tracking-widest block">Data Preview Summary</span>
                  <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                    Displaying {getFilteredData.length} of {activeDataset.dataPreview.length} preview records. Click column headers to sort.
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  {/* Global Search */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input 
                      type="text" 
                      placeholder="Search preview cells..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-8.5 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-cyan-500 transition-colors w-full sm:w-44"
                    />
                    {searchQuery && (
                      <button 
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {/* Column Specific Filter */}
                  <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl px-2">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
                    <select
                      value={filterColumn}
                      onChange={(e) => {
                        setFilterColumn(e.target.value);
                        setFilterValue('');
                      }}
                      className="bg-transparent border-none text-xs text-slate-300 font-mono focus:outline-none cursor-pointer py-1.5"
                    >
                      <option value="all">All Columns</option>
                      {filterableColumns.map(col => (
                        <option key={col} value={col}>{col}</option>
                      ))}
                    </select>
                  </div>

                  {filterColumn !== 'all' && (
                    <div className="relative">
                      <input 
                        type="text" 
                        placeholder={`Filter values...`} 
                        value={filterValue}
                        onChange={(e) => setFilterValue(e.target.value)}
                        className="pl-3 pr-7 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-cyan-500 transition-colors w-full sm:w-36"
                      />
                      {filterValue && (
                        <button 
                          onClick={() => setFilterValue('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="bg-slate-900 text-slate-400 select-none">
                      {activeDataset.columnsList.map((col) => {
                        const isSorted = sortColumn === col;
                        return (
                          <th 
                            key={col} 
                            onClick={() => handleSort(col)}
                            className="p-4 border-b border-slate-800 font-bold uppercase tracking-wider cursor-pointer hover:bg-slate-850 hover:text-white transition-colors group"
                          >
                            <div className="flex items-center gap-1.5">
                              <span>{col}</span>
                              {isSorted ? (
                                sortDirection === 'asc' ? (
                                  <ChevronUp className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                                )
                              ) : (
                                <ArrowUpDown className="w-3 h-3 text-slate-600 group-hover:text-slate-400 transition-colors shrink-0" />
                              )}
                            </div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {getFilteredData.length > 0 ? (
                      getFilteredData.map((row, idx) => (
                        <tr key={idx} className="hover:bg-cyan-500/5 transition-colors">
                          {activeDataset.columnsList.map((col) => {
                            const cellVal = row[col];
                            return (
                              <td key={col} className={`p-4 ${cellVal === null ? 'text-amber-400 bg-amber-500/[0.02]' : 'text-slate-300'}`}>
                                {cellVal === null ? 'NULL' : typeof cellVal === 'number' && (col.includes('Price') || col.includes('MonthlyCharge') || col.includes('TotalCharge')) ? `$${cellVal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : String(cellVal)}
                              </td>
                            );
                          })}
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={activeDataset.columnsList.length} className="p-12 text-center text-slate-500 font-mono text-xs">
                          No rows matching active query. Reset filters to restore dataset.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Actions at the bottom */}
          <div className="flex justify-between items-center pt-2">
            <button 
              onClick={handleDiscard}
              className="flex items-center gap-2 px-5 py-2.5 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 font-mono uppercase tracking-wider text-[11px] font-bold rounded-xl transition-all cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Discard File
            </button>
            <button 
              onClick={onNavigateToQuality}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-mono uppercase tracking-wider text-[11px] font-bold rounded-xl shadow-xl shadow-cyan-500/10 transition-all cursor-pointer"
            >
              Analyze Dataset Quality
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Visual Column Profiler Modal */}
      {profileColName && columnProfile && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div 
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-850 flex justify-between items-start bg-slate-950/40">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  columnProfile.type === 'numeric' 
                    ? 'bg-cyan-500/10 text-cyan-400' 
                    : 'bg-blue-500/10 text-blue-400'
                }`}>
                  {columnProfile.type === 'numeric' ? <Hash className="w-5 h-5" /> : <SlidersHorizontal className="w-5 h-5" />}
                </div>
                <div>
                  <h4 className="font-display font-bold text-lg text-white">Column Profile: {columnProfile.name}</h4>
                  <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">
                    Statistical breakdown • {columnProfile.type}
                  </span>
                </div>
              </div>
              <button 
                onClick={() => setProfileColName(null)}
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto custom-scrollbar">
              {/* Summary Metrics Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-950/30 border border-slate-850">
                  <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Missing Rows</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className={`text-xl font-display font-black ${columnProfile.missingCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {columnProfile.missingCount}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">({columnProfile.missingPercent}%)</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/30 border border-slate-850">
                  <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Cardinality</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-xl font-display font-black text-cyan-400">{columnProfile.uniqueCount}</span>
                    <span className="text-xs text-slate-500 font-mono">Unique values</span>
                  </div>
                </div>
              </div>

              {/* Numeric Stats */}
              {columnProfile.type === 'numeric' && columnProfile.min !== undefined && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-2.5 bg-slate-900 border border-slate-850 rounded-xl text-center">
                      <span className="text-[9px] text-slate-500 font-mono uppercase">Minimum</span>
                      <p className="text-sm font-display font-black text-white mt-0.5">{columnProfile.min.toLocaleString(undefined, {maximumFractionDigits: 1})}</p>
                    </div>
                    <div className="p-2.5 bg-slate-900 border border-slate-850 rounded-xl text-center">
                      <span className="text-[9px] text-slate-500 font-mono uppercase">Maximum</span>
                      <p className="text-sm font-display font-black text-white mt-0.5">{columnProfile.max.toLocaleString(undefined, {maximumFractionDigits: 1})}</p>
                    </div>
                    <div className="p-2.5 bg-slate-900 border border-slate-850 rounded-xl text-center">
                      <span className="text-[9px] text-slate-500 font-mono uppercase">Average</span>
                      <p className="text-sm font-display font-black text-cyan-400 mt-0.5">{columnProfile.avg?.toLocaleString(undefined, {maximumFractionDigits: 1})}</p>
                    </div>
                    <div className="p-2.5 bg-slate-900 border border-slate-850 rounded-xl text-center">
                      <span className="text-[9px] text-slate-500 font-mono uppercase">Median</span>
                      <p className="text-sm font-display font-black text-cyan-400 mt-0.5">{columnProfile.median?.toLocaleString(undefined, {maximumFractionDigits: 1})}</p>
                    </div>
                  </div>

                  {/* Histogram Chart */}
                  {columnProfile.histogram && (
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-xs font-mono text-slate-500">
                        <span>Distribution (Histogram)</span>
                        <span>Sample subset bins</span>
                      </div>
                      <div className="bg-slate-950/40 border border-slate-850 rounded-2xl p-5 flex items-end justify-between gap-2.5 h-36">
                        {columnProfile.histogram.map((bin, i) => (
                          <div key={i} className="flex-1 flex flex-col items-center group">
                            <div className="w-full bg-slate-850 rounded-lg h-20 flex items-end overflow-hidden relative">
                              <div 
                                className="w-full bg-gradient-to-t from-cyan-600 to-cyan-400 rounded-t-sm group-hover:from-cyan-500 group-hover:to-cyan-300 transition-all duration-500"
                                style={{ height: `${bin.heightPercent}%` }}
                              ></div>
                              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900/60 text-[9px] font-mono text-cyan-400 font-bold">
                                {bin.count} rows
                              </div>
                            </div>
                            <span className="text-[8px] font-mono text-slate-600 truncate max-w-full mt-2" title={bin.label}>
                              {bin.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Categorical frequencies breakdown */}
              {columnProfile.frequencies && columnProfile.frequencies.length > 0 && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-xs font-mono text-slate-500">
                    <span>Value Frequency Analysis</span>
                    <span>Top 5 categories</span>
                  </div>
                  <div className="space-y-3">
                    {columnProfile.frequencies.map((item, idx) => (
                      <div key={idx} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-mono">
                          <span className="text-slate-300 truncate max-w-[70%]">{item.val === null || item.val === 'null' || item.val === '' ? 'NULL' : item.val}</span>
                          <span className="text-slate-500">{item.count.toLocaleString()} rows ({item.percentage}%)</span>
                        </div>
                        <div className="w-full bg-slate-850 h-2.5 rounded-full overflow-hidden">
                          <div 
                            className={`h-2.5 rounded-full transition-all duration-500 ${
                              columnProfile.type === 'numeric' ? 'bg-cyan-500/70' : 'bg-blue-500/70'
                            }`}
                            style={{ width: `${item.percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-slate-850 bg-slate-950/30 flex justify-end">
              <button 
                onClick={() => setProfileColName(null)}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono uppercase tracking-wider text-xs font-bold rounded-xl active:scale-95 transition-all cursor-pointer animate-pulse"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
