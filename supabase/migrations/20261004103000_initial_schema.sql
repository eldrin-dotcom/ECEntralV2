-- 1. Announcements Table
CREATE TABLE announcements (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. ECEshare Inventory Table
CREATE TABLE inventory (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    item_code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'Available' CHECK (status IN ('Available', 'Borrowed', 'Maintenance')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. ECEshare Borrowing Logs
CREATE TABLE borrow_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    item_code TEXT REFERENCES inventory(item_code) ON DELETE CASCADE,
    borrower_name TEXT NOT NULL,
    borrower_email TEXT NOT NULL,
    borrowed_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    returned_at TIMESTAMP WITH TIME ZONE,
    status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Returned'))
);

-- 4. Officers Table (For the About section)
CREATE TABLE officers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    position TEXT NOT NULL,
    image_url TEXT,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Site Settings Table (Always strictly one row)
CREATE TABLE site_settings (
    id INTEGER PRIMARY KEY DEFAULT 1,
    mission_text TEXT,
    vision_text TEXT,
    facebook_url TEXT,
    instagram_url TEXT,
    elibrary_drive_link TEXT
);

-- Insert the default single row for settings
INSERT INTO site_settings (id, mission_text, vision_text) 
VALUES (1, 'Our Mission', 'Our Vision')
ON CONFLICT DO NOTHING;
