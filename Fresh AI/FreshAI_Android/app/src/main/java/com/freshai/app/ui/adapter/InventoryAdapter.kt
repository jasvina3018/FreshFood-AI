package com.freshai.app.ui.adapter

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.core.content.ContextCompat
import androidx.recyclerview.widget.RecyclerView
import com.freshai.app.R
import com.freshai.app.data.model.UserScanItem
import com.freshai.app.databinding.ItemInventoryFoodBinding

class InventoryAdapter(
    private var items: List<UserScanItem> = emptyList(),
    private val onDeleteClick: (UserScanItem) -> Unit
) : RecyclerView.Adapter<InventoryAdapter.ViewHolder>() {

    fun updateData(newItems: List<UserScanItem>) {
        items = newItems
        notifyDataSetChanged()
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val binding = ItemInventoryFoodBinding.inflate(
            LayoutInflater.from(parent.context), parent, false
        )
        return ViewHolder(binding)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        val item = items[position]
        holder.bind(item, onDeleteClick)
    }

    override fun getItemCount(): Int = items.size

    class ViewHolder(private val binding: ItemInventoryFoodBinding) :
        RecyclerView.ViewHolder(binding.root) {

        fun bind(item: UserScanItem, onDeleteClick: (UserScanItem) -> Unit) {
            binding.tvItemName.text = item.foodName
            binding.tvItemEmoji.text = if (item.emoji.isNotEmpty()) item.emoji else "🥗"
            binding.tvItemCategory.text = "${item.category} • ${item.calories} kcal"

            binding.pbItemFreshness.progress = item.freshnessPct

            val context = binding.root.context
            binding.tvItemStatusBadge.text = item.status
            when (item.status.lowercase()) {
                "fresh" -> {
                    binding.tvItemStatusBadge.background = ContextCompat.getDrawable(context, R.drawable.bg_badge_fresh)
                    binding.tvItemStatusBadge.setTextColor(ContextCompat.getColor(context, R.color.status_fresh_text))
                    binding.pbItemFreshness.progressTintList = ContextCompat.getColorStateList(context, R.color.primary)
                }
                "aging", "expiring" -> {
                    binding.tvItemStatusBadge.background = ContextCompat.getDrawable(context, R.drawable.bg_badge_aging)
                    binding.tvItemStatusBadge.setTextColor(ContextCompat.getColor(context, R.color.status_aging_text))
                    binding.pbItemFreshness.progressTintList = ContextCompat.getColorStateList(context, R.color.status_aging_text)
                }
                else -> {
                    binding.tvItemStatusBadge.background = ContextCompat.getDrawable(context, R.drawable.bg_badge_spoiled)
                    binding.tvItemStatusBadge.setTextColor(ContextCompat.getColor(context, R.color.status_spoiled_text))
                    binding.pbItemFreshness.progressTintList = ContextCompat.getColorStateList(context, R.color.status_spoiled_text)
                }
            }

            binding.btnDelete.setOnClickListener {
                onDeleteClick(item)
            }
        }
    }
}
