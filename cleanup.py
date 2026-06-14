import re, os

base = r'C:\Users\zmr\AppData\Roaming\TRAE SOLO CN\ModularData\ai-agent\work-mode-projects\6a2155c0241bf4738df2f09c\campus-app\src'

def fix_file(filepath):
    """Fix a corrupted file by removing all bad ({ pressed }) => [ insertions."""
    with open(filepath, 'r', encoding='utf-8-sig') as f:
        content = f.read()

    # Remove all corrupted "({ pressed }) => [" that were inserted in wrong places
    # These appear as standalone lines or mid-line insertions that break syntax
    # Pattern: ({ pressed }) => [SOMETHING, pressed && { opacity: 0.7 }]
    # where SOMETHING is fragments of code that shouldn't be there

    # First, let's try a different approach - just remove the bad insertions
    # The bad insertions always contain ", pressed && { opacity: 0.7 }]"
    # and they appear in places where they shouldn't (import statements, destructuring, etc.)

    # Remove bad patterns like: ({ pressed }) => [useMemo } from 'react';
    # These are clearly wrong - they have "from 'react'" or similar after them
    content = re.sub(r"\s*\(\{ pressed \}\) => \[[^\]]*?\],\s*pressed && \{ opacity: 0\.7 \}\]", "", content)

    # Also fix remaining "import { ... Pressable ... }" that might have been mangled
    # Fix import lines that might have extra Pressable
    lines = content.split('\n')
    new_lines = []
    for line in lines:
        # Skip empty lines that resulted from removals
        if line.strip() == '' and new_lines and new_lines[-1].strip() == '':
            continue
        new_lines.append(line)
    content = '\n'.join(new_lines)

    # Clean up multiple blank lines
    content = re.sub(r'\n{3,}', '\n\n', content)

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f'Cleaned: {os.path.relpath(filepath, base)}')

files = [
    r'screens\HomeScreen.js',
    r'components\SearchBar.js',
    r'screens\detail\SecondHandDetailScreen.js',
    r'screens\PostScreen.js',
    r'screens\CarpoolScreen.js',
    r'screens\LostFoundScreen.js',
    r'navigation\TabNavigator.js',
    r'screens\detail\JobDetailScreen.js',
    r'screens\detail\CarpoolDetailScreen.js',
    r'screens\detail\LostFoundDetailScreen.js',
    r'screens\detail\ExpressDetailScreen.js',
    r'screens\JobScreen.js',
    r'screens\ServicesScreen.js',
    r'screens\detail\NewsDetailScreen.js',
    r'components\SectionHeader.js',
    r'components\Card.js',
]

for rel in files:
    fix_file(os.path.join(base, rel))

print('\nCleanup done!')
