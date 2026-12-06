#if UNITY_EDITOR
using UnityEditor;
using UnityEngine;

public class BattlebackPixelImportPreset : AssetPostprocessor
{
    void OnPreprocessTexture()
    {
        if (!assetPath.Contains("Battlebacks")) return;

        var importer = (TextureImporter)assetImporter;
        importer.textureType = TextureImporterType.Sprite;
        importer.filterMode = FilterMode.Point;
        importer.textureCompression = TextureImporterCompression.Uncompressed;
        importer.mipmapEnabled = false;
        importer.npotScale = TextureImporterNPOTScale.None;
    }
}
#endif
