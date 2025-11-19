const db = require('./db');

const schools = [
  // CAT A Schools (Aggregate 6-9) - 50+ schools
  { code: 'A001', name: 'Accra Senior High', location: 'Accra, Greater Accra', capacity: 250, category: 'CAT A' },
  { code: 'A002', name: 'Kumasi Academy', location: 'Kumasi, Ashanti', capacity: 220, category: 'CAT A' },
  { code: 'A003', name: 'Cape Coast Model', location: 'Cape Coast, Central', capacity: 140, category: 'CAT A' },
  { code: 'A004', name: 'Tafo Secondary School', location: 'Kumasi, Ashanti', capacity: 180, category: 'CAT A' },
  { code: 'A005', name: 'Opoku Ware School', location: 'Kumasi, Ashanti', capacity: 200, category: 'CAT A' },
  { code: 'A006', name: 'Achimota School', location: 'Accra, Greater Accra', capacity: 280, category: 'CAT A' },
  { code: 'A007', name: 'Adisadel College', location: 'Cape Coast, Central', capacity: 160, category: 'CAT A' },
  { code: 'A008', name: 'Presec-Legon', location: 'Accra, Greater Accra', capacity: 240, category: 'CAT A' },
  { code: 'A009', name: 'Methodist Girls High School', location: 'Cape Coast, Central', capacity: 150, category: 'CAT A' },
  { code: 'A010', name: 'Sekondi College', location: 'Sekondi, Western', capacity: 170, category: 'CAT A' },
  { code: 'A011', name: 'Foso Secondary School', location: 'Foso, Central', capacity: 130, category: 'CAT A' },
  { code: 'A012', name: 'Tema Secondary School', location: 'Tema, Greater Accra', capacity: 190, category: 'CAT A' },
  { code: 'A013', name: 'Prempeh College', location: 'Kumasi, Ashanti', capacity: 210, category: 'CAT A' },
  { code: 'A014', name: 'Osei Tutu Senior High', location: 'Kumasi, Ashanti', capacity: 165, category: 'CAT A' },
  { code: 'A015', name: 'Holy Child School', location: 'Takoradi, Western', capacity: 155, category: 'CAT A' },
  { code: 'A016', name: 'Bolgatanga Senior High', location: 'Bolgatanga, Upper East', capacity: 140, category: 'CAT A' },
  { code: 'A017', name: 'Tamale Senior High', location: 'Tamale, Northern', capacity: 175, category: 'CAT A' },
  { code: 'A018', name: 'Wesley Girls High School', location: 'Cape Coast, Central', capacity: 145, category: 'CAT A' },
  { code: 'A019', name: 'St. Augustine College', location: 'Cape Coast, Central', capacity: 160, category: 'CAT A' },
  { code: 'A020', name: 'Kumawu Senior High School', location: 'Kumawu, Ashanti', capacity: 135, category: 'CAT A' },
  { code: 'A021', name: 'Amponsah Annang Senior High', location: 'Ashanti, Ashanti', capacity: 120, category: 'CAT A' },
  { code: 'A022', name: 'Ashanti Mampong School', location: 'Mampong, Ashanti', capacity: 125, category: 'CAT A' },
  { code: 'A023', name: 'Ejisu Senior High', location: 'Ejisu, Ashanti', capacity: 130, category: 'CAT A' },
  { code: 'A024', name: 'Obuasi Senior High', location: 'Obuasi, Ashanti', capacity: 125, category: 'CAT A' },
  { code: 'A025', name: 'Enchi Senior High', location: 'Enchi, Western', capacity: 115, category: 'CAT A' },
  { code: 'A026', name: 'Tarkwa Senior High', location: 'Tarkwa, Western', capacity: 140, category: 'CAT A' },
  { code: 'A027', name: 'Wassaw Senior High', location: 'Takoradi, Western', capacity: 110, category: 'CAT A' },
  { code: 'A028', name: 'Axim Senior High', location: 'Axim, Western', capacity: 100, category: 'CAT A' },
  { code: 'A029', name: 'Juaso Senior High', location: 'Juaso, Ashanti', capacity: 118, category: 'CAT A' },
  { code: 'A030', name: 'Dunkwa Senior High', location: 'Dunkwa, Central', capacity: 122, category: 'CAT A' },
  { code: 'A031', name: 'Assin Fosu Senior High', location: 'Assin Fosu, Central', capacity: 128, category: 'CAT A' },
  { code: 'A032', name: 'Winneba Senior High', location: 'Winneba, Central', capacity: 135, category: 'CAT A' },
  { code: 'A033', name: 'Abuakwa Senior High', location: 'Abuakwa, Eastern', capacity: 130, category: 'CAT A' },
  { code: 'A034', name: 'Koforidua High School', location: 'Koforidua, Eastern', capacity: 145, category: 'CAT A' },
  { code: 'A035', name: 'Nkawkaw Secondary School', location: 'Nkawkaw, Eastern', capacity: 120, category: 'CAT A' },
  { code: 'A036', name: 'Swedru Secondary School', location: 'Swedru, Central', capacity: 132, category: 'CAT A' },
  { code: 'A037', name: 'Agogo Secondary School', location: 'Agogo, Ashanti', capacity: 127, category: 'CAT A' },
  { code: 'A038', name: 'Ankobia Secondary School', location: 'Ankobia, Ashanti', capacity: 119, category: 'CAT A' },
  { code: 'A039', name: 'Bekwai Secondary School', location: 'Bekwai, Ashanti', capacity: 125, category: 'CAT A' },
  { code: 'A040', name: 'Konongo Odumase School', location: 'Konongo, Ashanti', capacity: 121, category: 'CAT A' },
  { code: 'A041', name: 'Osino Senior High', location: 'Osino, Eastern', capacity: 116, category: 'CAT A' },
  { code: 'A042', name: 'Kibi Senior High School', location: 'Kibi, Eastern', capacity: 117, category: 'CAT A' },
  { code: 'A043', name: 'Akuapem Senior High', location: 'Akuapem, Eastern', capacity: 128, category: 'CAT A' },
  { code: 'A044', name: 'Ho Senior High School', location: 'Ho, Volta', capacity: 135, category: 'CAT A' },
  { code: 'A045', name: 'Keta Senior High', location: 'Keta, Volta', capacity: 112, category: 'CAT A' },
  { code: 'A046', name: 'Aflao Senior High', location: 'Aflao, Volta', capacity: 110, category: 'CAT A' },
  { code: 'A047', name: 'Dambai Senior High', location: 'Dambai, Volta', capacity: 108, category: 'CAT A' },
  { code: 'A048', name: 'Kpandu Senior High', location: 'Kpandu, Volta', capacity: 115, category: 'CAT A' },
  { code: 'A049', name: 'Damongo Senior High', location: 'Damongo, Savannah', capacity: 105, category: 'CAT A' },
  { code: 'A050', name: 'Wa Secondary School', location: 'Wa, Upper West', capacity: 118, category: 'CAT A' },
  { code: 'A051', name: 'Navrongo Senior High', location: 'Navrongo, Upper East', capacity: 125, category: 'CAT A' },
  
  // CAT B Schools (Aggregate 10-15) - 50+ schools
  { code: 'B001', name: 'Lakeside College', location: 'Accra, Greater Accra', capacity: 200, category: 'CAT B' },
  { code: 'B002', name: 'Takoradi Senior High', location: 'Takoradi, Western', capacity: 180, category: 'CAT B' },
  { code: 'B003', name: 'Labadi Secondary School', location: 'Accra, Greater Accra', capacity: 185, category: 'CAT B' },
  { code: 'B004', name: 'Kasoa Technical Institute', location: 'Kasoa, Central', capacity: 160, category: 'CAT B' },
  { code: 'B005', name: 'Nungua Senior High', location: 'Nungua, Greater Accra', capacity: 165, category: 'CAT B' },
  { code: 'B006', name: 'Legon Secondary', location: 'Accra, Greater Accra', capacity: 155, category: 'CAT B' },
  { code: 'B007', name: 'Korle Bu Secondary', location: 'Accra, Greater Accra', capacity: 150, category: 'CAT B' },
  { code: 'B008', name: 'Gbawe Secondary', location: 'Accra, Greater Accra', capacity: 148, category: 'CAT B' },
  { code: 'B009', name: 'Dansoman Secondary', location: 'Accra, Greater Accra', capacity: 145, category: 'CAT B' },
  { code: 'B010', name: 'Kaneshie Secondary', location: 'Accra, Greater Accra', capacity: 142, category: 'CAT B' },
  { code: 'B011', name: 'Tema Community 1 School', location: 'Tema, Greater Accra', capacity: 170, category: 'CAT B' },
  { code: 'B012', name: 'Tema Community 2 School', location: 'Tema, Greater Accra', capacity: 168, category: 'CAT B' },
  { code: 'B013', name: 'Tema Community 3 School', location: 'Tema, Greater Accra', capacity: 166, category: 'CAT B' },
  { code: 'B014', name: 'Tema Community 4 School', location: 'Tema, Greater Accra', capacity: 164, category: 'CAT B' },
  { code: 'B015', name: 'Tema Community 5 School', location: 'Tema, Greater Accra', capacity: 162, category: 'CAT B' },
  { code: 'B016', name: 'Tema Community 6 School', location: 'Tema, Greater Accra', capacity: 160, category: 'CAT B' },
  { code: 'B017', name: 'Ashanti Mampong Secondary', location: 'Mampong, Ashanti', capacity: 155, category: 'CAT B' },
  { code: 'B018', name: 'Ejisu Secondary School', location: 'Ejisu, Ashanti', capacity: 152, category: 'CAT B' },
  { code: 'B019', name: 'Juaso Secondary School', location: 'Juaso, Ashanti', capacity: 148, category: 'CAT B' },
  { code: 'B020', name: 'Konongo Secondary', location: 'Konongo, Ashanti', capacity: 145, category: 'CAT B' },
  { code: 'B021', name: 'Kintampo Secondary', location: 'Kintampo, Bono', capacity: 140, category: 'CAT B' },
  { code: 'B022', name: 'Sunyani Secondary', location: 'Sunyani, Bono', capacity: 158, category: 'CAT B' },
  { code: 'B023', name: 'Fiapre Secondary', location: 'Sunyani, Bono', capacity: 138, category: 'CAT B' },
  { code: 'B024', name: 'Techiman Secondary', location: 'Techiman, Bono East', capacity: 150, category: 'CAT B' },
  { code: 'B025', name: 'Sekyere Secondary', location: 'Sekyere, Ashanti', capacity: 135, category: 'CAT B' },
  { code: 'B026', name: 'Wassa Amenano Secondary', location: 'Tarkwa, Western', capacity: 145, category: 'CAT B' },
  { code: 'B027', name: 'Ankobra Secondary', location: 'Takoradi, Western', capacity: 140, category: 'CAT B' },
  { code: 'B028', name: 'Dixcove Secondary', location: 'Dixcove, Western', capacity: 125, category: 'CAT B' },
  { code: 'B029', name: 'Half Assini Secondary', location: 'Half Assini, Western', capacity: 120, category: 'CAT B' },
  { code: 'B030', name: 'Nzema East Secondary', location: 'Nzema East, Western', capacity: 118, category: 'CAT B' },
  { code: 'B031', name: 'Cape Coast Secondary', location: 'Cape Coast, Central', capacity: 155, category: 'CAT B' },
  { code: 'B032', name: 'Gomoa Secondary', location: 'Gomoa, Central', capacity: 142, category: 'CAT B' },
  { code: 'B033', name: 'Saltpond Secondary', location: 'Saltpond, Central', capacity: 135, category: 'CAT B' },
  { code: 'B034', name: 'Mfantsiman Secondary', location: 'Mfantsiman, Central', capacity: 148, category: 'CAT B' },
  { code: 'B035', name: 'Abura Dunkwa Secondary', location: 'Abura, Central', capacity: 130, category: 'CAT B' },
  { code: 'B036', name: 'Asokwa Secondary', location: 'Asokwa, Central', capacity: 125, category: 'CAT B' },
  { code: 'B037', name: 'Koforidua Secondary', location: 'Koforidua, Eastern', capacity: 160, category: 'CAT B' },
  { code: 'B038', name: 'New Juaso Secondary', location: 'New Juaso, Eastern', capacity: 140, category: 'CAT B' },
  { code: 'B039', name: 'Kwahu Secondary', location: 'Kwahu, Eastern', capacity: 135, category: 'CAT B' },
  { code: 'B040', name: 'Akyem Oda Secondary', location: 'Akyem Oda, Eastern', capacity: 138, category: 'CAT B' },
  { code: 'B041', name: 'Akyem Kukurantumi Secondary', location: 'Akyem Kukurantumi, Eastern', capacity: 132, category: 'CAT B' },
  { code: 'B042', name: 'Akyem Tafo Secondary', location: 'Akyem Tafo, Eastern', capacity: 129, category: 'CAT B' },
  { code: 'B043', name: 'Ho Technical Institute', location: 'Ho, Volta', capacity: 145, category: 'CAT B' },
  { code: 'B044', name: 'Sogakope Secondary', location: 'Sogakope, Volta', capacity: 128, category: 'CAT B' },
  { code: 'B045', name: 'Akatsi Secondary', location: 'Akatsi, Volta', capacity: 125, category: 'CAT B' },
  { code: 'B046', name: 'Worawora Secondary', location: 'Worawora, Volta', capacity: 120, category: 'CAT B' },
  { code: 'B047', name: 'Norla Secondary', location: 'Norla, Northern', capacity: 130, category: 'CAT B' },
  { code: 'B048', name: 'Gushegu Secondary', location: 'Gushegu, Northern', capacity: 125, category: 'CAT B' },
  { code: 'B049', name: 'Karaga Secondary', location: 'Karaga, Northern', capacity: 122, category: 'CAT B' },
  { code: 'B050', name: 'Bawku Secondary', location: 'Bawku, Upper East', capacity: 128, category: 'CAT B' },
  { code: 'B051', name: 'Gowrie Secondary', location: 'Gowrie, Upper West', capacity: 118, category: 'CAT B' },
  
  // CAT C Schools (Aggregate 16-30) - 50+ schools
  { code: 'C001', name: 'Riverside High School', location: 'Accra, Greater Accra', capacity: 180, category: 'CAT C' },
  { code: 'C002', name: 'Hilltop Secondary', location: 'Accra, Greater Accra', capacity: 170, category: 'CAT C' },
  { code: 'C003', name: 'Lakewood Secondary', location: 'Accra, Greater Accra', capacity: 165, category: 'CAT C' },
  { code: 'C004', name: 'Millbrook Secondary', location: 'Accra, Greater Accra', capacity: 160, category: 'CAT C' },
  { code: 'C005', name: 'Oakridge Secondary', location: 'Accra, Greater Accra', capacity: 155, category: 'CAT C' },
  { code: 'C006', name: 'Pinewood Secondary', location: 'Tema, Greater Accra', capacity: 158, category: 'CAT C' },
  { code: 'C007', name: 'Ridgeway Secondary', location: 'Tema, Greater Accra', capacity: 152, category: 'CAT C' },
  { code: 'C008', name: 'Sunnyvale Secondary', location: 'Accra, Greater Accra', capacity: 148, category: 'CAT C' },
  { code: 'C009', name: 'Thornfield Secondary', location: 'Accra, Greater Accra', capacity: 145, category: 'CAT C' },
  { code: 'C010', name: 'Valleyview Secondary', location: 'Accra, Greater Accra', capacity: 142, category: 'CAT C' },
  { code: 'C011', name: 'Whitewood Secondary', location: 'Kumasi, Ashanti', capacity: 150, category: 'CAT C' },
  { code: 'C012', name: 'Blackthorn Secondary', location: 'Kumasi, Ashanti', capacity: 148, category: 'CAT C' },
  { code: 'C013', name: 'Goldstream Secondary', location: 'Kumasi, Ashanti', capacity: 145, category: 'CAT C' },
  { code: 'C014', name: 'Silverstone Secondary', location: 'Kumasi, Ashanti', capacity: 142, category: 'CAT C' },
  { code: 'C015', name: 'Brightfield Secondary', location: 'Kumasi, Ashanti', capacity: 140, category: 'CAT C' },
  { code: 'C016', name: 'Clearwater Secondary', location: 'Takoradi, Western', capacity: 138, category: 'CAT C' },
  { code: 'C017', name: 'Deepwood Secondary', location: 'Takoradi, Western', capacity: 135, category: 'CAT C' },
  { code: 'C018', name: 'Evergreen Secondary', location: 'Takoradi, Western', capacity: 132, category: 'CAT C' },
  { code: 'C019', name: 'Fairmeadow Secondary', location: 'Takoradi, Western', capacity: 130, category: 'CAT C' },
  { code: 'C020', name: 'Greenfield Secondary', location: 'Cape Coast, Central', capacity: 135, category: 'CAT C' },
  { code: 'C021', name: 'Hazelwood Secondary', location: 'Cape Coast, Central', capacity: 133, category: 'CAT C' },
  { code: 'C022', name: 'Ironstone Secondary', location: 'Cape Coast, Central', capacity: 131, category: 'CAT C' },
  { code: 'C023', name: 'Jadebury Secondary', location: 'Cape Coast, Central', capacity: 128, category: 'CAT C' },
  { code: 'C024', name: 'Kingstone Secondary', location: 'Koforidua, Eastern', capacity: 135, category: 'CAT C' },
  { code: 'C025', name: 'Laurelwood Secondary', location: 'Koforidua, Eastern', capacity: 130, category: 'CAT C' },
  { code: 'C026', name: 'Maplegrove Secondary', location: 'Koforidua, Eastern', capacity: 128, category: 'CAT C' },
  { code: 'C027', name: 'Narborough Secondary', location: 'Koforidua, Eastern', capacity: 126, category: 'CAT C' },
  { code: 'C028', name: 'Oakbrook Secondary', location: 'Ho, Volta', capacity: 132, category: 'CAT C' },
  { code: 'C029', name: 'Palmgrove Secondary', location: 'Ho, Volta', capacity: 129, category: 'CAT C' },
  { code: 'C030', name: 'Quietdale Secondary', location: 'Ho, Volta', capacity: 127, category: 'CAT C' },
  { code: 'C031', name: 'Ravencrest Secondary', location: 'Ho, Volta', capacity: 125, category: 'CAT C' },
  { code: 'C032', name: 'Shadowhill Secondary', location: 'Tamale, Northern', capacity: 130, category: 'CAT C' },
  { code: 'C033', name: 'Stonegate Secondary', location: 'Tamale, Northern', capacity: 128, category: 'CAT C' },
  { code: 'C034', name: 'Timber Oaks Secondary', location: 'Tamale, Northern', capacity: 126, category: 'CAT C' },
  { code: 'C035', name: 'Underwood Secondary', location: 'Tamale, Northern', capacity: 124, category: 'CAT C' },
  { code: 'C036', name: 'Viewpoint Secondary', location: 'Bolgatanga, Upper East', capacity: 125, category: 'CAT C' },
  { code: 'C037', name: 'Westfield Secondary', location: 'Bolgatanga, Upper East', capacity: 123, category: 'CAT C' },
  { code: 'C038', name: 'Xanadu Secondary', location: 'Bolgatanga, Upper East', capacity: 121, category: 'CAT C' },
  { code: 'C039', name: 'Yardley Secondary', location: 'Wa, Upper West', capacity: 120, category: 'CAT C' },
  { code: 'C040', name: 'Zenith Secondary', location: 'Wa, Upper West', capacity: 119, category: 'CAT C' },
  { code: 'C041', name: 'Alpacine Secondary', location: 'Tema, Greater Accra', capacity: 138, category: 'CAT C' },
  { code: 'C042', name: 'Betony Secondary', location: 'Tema, Greater Accra', capacity: 135, category: 'CAT C' },
  { code: 'C043', name: 'Celadine Secondary', location: 'Tema, Greater Accra', capacity: 132, category: 'CAT C' },
  { code: 'C044', name: 'Daffodil Secondary', location: 'Tema, Greater Accra', capacity: 130, category: 'CAT C' },
  { code: 'C045', name: 'Echinacea Secondary', location: 'Ashanti, Ashanti', capacity: 128, category: 'CAT C' },
  { code: 'C046', name: 'Freesia Secondary', location: 'Ashanti, Ashanti', capacity: 126, category: 'CAT C' },
  { code: 'C047', name: 'Geranium Secondary', location: 'Ashanti, Ashanti', capacity: 124, category: 'CAT C' },
  { code: 'C048', name: 'Heather Secondary', location: 'Ashanti, Ashanti', capacity: 122, category: 'CAT C' },
  { code: 'C049', name: 'Iris Secondary', location: 'Central, Central', capacity: 125, category: 'CAT C' },
  { code: 'C050', name: 'Jasmine Secondary', location: 'Central, Central', capacity: 123, category: 'CAT C' },
  { code: 'C051', name: 'Kaleidoscope Secondary', location: 'Eastern, Eastern', capacity: 121, category: 'CAT C' }
];

const students = [
  // These scores are BECE aggregates (6-30) so placement can run immediately
  { name: 'Alice', registration_no: 'R001', score: 7 },   // CAT A
  { name: 'Bob', registration_no: 'R002', score: 12 },    // CAT B
  { name: 'Chinedu', registration_no: 'R003', score: 6 }, // CAT A
  { name: 'Damilola', registration_no: 'R004', score: 20 },// CAT C
  { name: 'Emeka', registration_no: 'R005', score: 15 }   // CAT B
];

function seed() {
  // Ensure 'category' and 'location' columns exist before inserting/updating
  db.all("PRAGMA table_info(schools)", (err, rows) => {
    if (err) return console.error('Failed to read schools table info', err);
    const hasCategory = rows && rows.find(r => r.name === 'category');
    const hasLocation = rows && rows.find(r => r.name === 'location');
    
    const ensureColumns = (cb) => {
      let remaining = 0;
      if (!hasCategory) remaining++;
      if (!hasLocation) remaining++;
      
      if (remaining === 0) return cb();
      
      if (!hasCategory) {
        db.exec("ALTER TABLE schools ADD COLUMN category TEXT", (aErr) => {
          if (aErr && !aErr.message.includes('duplicate column')) return cb(aErr);
          remaining--;
          if (remaining === 0) cb();
        });
      }
      if (!hasLocation) {
        db.exec("ALTER TABLE schools ADD COLUMN location TEXT", (aErr) => {
          if (aErr && !aErr.message.includes('duplicate column')) return cb(aErr);
          remaining--;
          if (remaining === 0) cb();
        });
      }
    };

    ensureColumns((ensureErr) => {
      if (ensureErr) return console.error('Failed to ensure columns', ensureErr);

      db.serialize(() => {
        const insertSchool = db.prepare('INSERT OR IGNORE INTO schools (code, name, location, capacity) VALUES (?,?,?,?)');
        schools.forEach(s => insertSchool.run([s.code, s.name, s.location, s.capacity]));
        insertSchool.finalize();
        
        // Update categories and locations for existing rows
        const updateSchool = db.prepare('UPDATE schools SET category = ?, location = ? WHERE code = ?');
        schools.forEach(s => updateSchool.run([s.category, s.location, s.code]));
        updateSchool.finalize();

        const insertStudent = db.prepare('INSERT OR IGNORE INTO students (name, registration_no, score) VALUES (?,?,?)');
        students.forEach(s => insertStudent.run([s.name, s.registration_no, s.score]));
        insertStudent.finalize();

        // Example choices (preferences)
        // Assign preferences by student registration no lookup
        db.all('SELECT id, registration_no FROM students', (er, rows) => {
          if (er) return console.error(er);
          const regMap = {};
          rows.forEach(r => regMap[r.registration_no] = r.id);

          db.all('SELECT id, code FROM schools', (se, srows) => {
            if (se) return console.error(se);
            const schoolIds = srows.map(s => s.id);

            const insertChoice = db.prepare('INSERT INTO choices (student_id, preference_order, school_id) VALUES (?,?,?)');
            // Simple round-robin preferences for demo
            Object.values(regMap).forEach((sid, idx) => {
              const prefs = schoolIds.slice(idx % schoolIds.length).concat(schoolIds.slice(0, idx % schoolIds.length));
              prefs.forEach((sch, pIdx) => insertChoice.run([sid, pIdx+1, sch]));
            });
            insertChoice.finalize(() => console.log('Seed complete'));
          });
        });
      });
    });
  });
}

seed();
