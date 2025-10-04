from PIL import Image, ImageDraw, ImageFont
import os

def create_icon(size, text_size_ratio=0.5):
    # Create a square image with transparent background
    img = Image.new('RGBA', (size, size), (255, 255, 255, 0))
    d = ImageDraw.Draw(img)
    
    # Draw a blue rectangle with rounded corners
    d.rounded_rectangle([(0, 0), (size-1, size-1)], size*0.2, fill='#0078D2')
    
    # Add text (LB for Loyalty Bank)
    try:
        # Calculate font size based on image size
        font_size = int(size * text_size_ratio)
        font = ImageFont.truetype("arialbd.ttf", font_size)
    except IOError:
        font = ImageFont.load_default()
    
    # Position the text in the center
    text = "LB"
    text_bbox = d.textbbox((0, 0), text, font=font)
    text_width = text_bbox[2] - text_bbox[0]
    text_height = text_bbox[3] - text_bbox[1]
    position = ((size - text_width) // 2, (size - text_height) // 2 - 2)
    
    d.text(position, text, fill='white', font=font)
    return img

def create_favicon():
    # Create directory if it doesn't exist
    os.makedirs('icons', exist_ok=True)
    
    # Generate different icon sizes
    sizes = [16, 32, 48, 64, 96, 128, 192, 256, 384, 512]
    
    # Save as favicon.ico (multiple sizes in one file)
    ico_sizes = [16, 32, 48, 64]
    ico_images = []
    for size in ico_sizes:
        ico_images.append(create_icon(size))
    
    # Save ICO file with multiple sizes
    ico_images[0].save('favicon.ico', format='ICO', sizes=[(s, s) for s in ico_sizes], append_images=ico_images[1:])
    
    # Save PNG files for web manifest
    for size in sizes:
        if size >= 192:  # Only generate larger sizes for web manifest
            img = create_icon(size, 0.4)  # Smaller text ratio for larger icons
            img.save(f'icons/icon-{size}x{size}.png', 'PNG')
    
    # Update web manifest with the correct paths
    update_web_manifest()

def update_web_manifest():
    manifest = {
        "name": "Loyalty Bank",
        "short_name": "Loyalty Bank",
        "description": "Loyalty Bank - Your trusted banking partner",
        "start_url": "/index.html",
        "display": "standalone",
        "background_color": "#ffffff",
        "theme_color": "#0078D2",
        "icons": [
            {
                "src": "/icons/icon-192x192.png",
                "sizes": "192x192",
                "type": "image/png"
            },
            {
                "src": "/icons/icon-512x512.png",
                "sizes": "512x512",
                "type": "image/png"
            }
        ]
    }
    
    import json
    with open('site.webmanifest', 'w') as f:
        json.dump(manifest, f, indent=4)

    # Also save as PNG for better quality in some browsers
    img.save('favicon.png')
    
    # Create a simple SVG version
    svg = '''<svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
  <rect width="32" height="32" rx="6" fill="#0078D2"/>
  <text x="50%" y="50%" font-family="Arial, sans-serif" font-weight="bold" font-size="16" fill="white" text-anchor="middle" dominant-baseline="middle">LB</text>
</svg>'''
    
    with open('favicon.svg', 'w') as f:
        f.write(svg)
    
    # Create Safari pinned tab SVG
    safari_svg = '''<svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
  <rect width="32" height="32" rx="6" fill="#0078D2"/>
  <text x="50%" y="50%" font-family="Arial, sans-serif" font-weight="bold" font-size="16" fill="white" text-anchor="middle" dominant-baseline="middle">LB</text>
</svg>'''
    
    with open('safari-pinned-tab.svg', 'w') as f:
        f.write(safari_svg)
    
    print("Favicon files created successfully!")

if __name__ == "__main__":
    create_favicon()
